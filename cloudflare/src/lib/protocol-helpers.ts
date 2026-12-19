import type { ProxyNode } from "../types";

export const SNELL_V6_MODES = ["default", "unshaped", "unsafe-raw"] as const;

const utf8Encoder = new TextEncoder();
const utf8Decoder = new TextDecoder("utf-8", { fatal: true, ignoreBOM: false });

export function normalizeSnellV6Mode(mode: unknown): string | undefined {
  if (mode === undefined || mode === null) return undefined;
  const normalized = String(mode).trim().toLowerCase();
  if (!normalized) return undefined;
  return (SNELL_V6_MODES as readonly string[]).includes(normalized) ? normalized : undefined;
}

export function isValidSnellV6Psk(psk: unknown): boolean {
  if (typeof psk !== "string" && !(typeof psk === "number" && Number.isFinite(psk))) return false;
  const length = utf8Encoder.encode(String(psk)).byteLength;
  return length >= 12 && length <= 255;
}

export function getSnellObfsMode(proxy: ProxyNode): string {
  const obfsOpts = proxy["obfs-opts"] as Record<string, unknown> | undefined;
  if (obfsOpts && typeof obfsOpts.mode === "string") return obfsOpts.mode.trim().toLowerCase();
  if (typeof proxy.obfs === "string") return proxy.obfs.trim().toLowerCase();
  return "";
}

export function isValidMihomoSnell(proxy: ProxyNode): boolean {
  const version = Number(proxy.version ?? 1);
  if (![0, 1, 2, 3, 4, 5, 6].includes(version)) return false;
  const psk = proxy.psk ?? proxy.password;
  if (typeof psk !== "string" && !(typeof psk === "number" && Number.isFinite(psk))) return false;
  const obfsOpts = proxy["obfs-opts"];
  if (obfsOpts !== undefined && (typeof obfsOpts !== "object" || obfsOpts === null || Array.isArray(obfsOpts))) {
    return false;
  }
  const obfsMode = getSnellObfsMode(proxy);
  const allowedObfs = version === 6 ? ["", "shadow-tls", "restls", "jls"] : ["", "shadow-tls", "restls", "jls", "http", "tls"];
  if (!allowedObfs.includes(obfsMode)) return false;
  if (version === 6) {
    if (!isValidSnellV6Psk(psk)) return false;
    if (proxy.mode !== undefined && proxy.mode !== "" && !normalizeSnellV6Mode(proxy.mode)) return false;
  }
  return true;
}

export function decodeQxAlpn(raw: unknown): string[] | undefined {
  if (typeof raw !== "string") return undefined;
  const hex = raw.trim().replace(/:/g, "");
  if (!hex || hex.length % 2 !== 0 || /[^0-9a-f]/i.test(hex)) return undefined;
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < hex.length; i += 2) {
    bytes[i / 2] = Number.parseInt(hex.slice(i, i + 2), 16);
  }
  const alpn: string[] = [];
  for (let offset = 0; offset < bytes.length;) {
    const length = bytes[offset++];
    if (!length || offset + length > bytes.length) return undefined;
    try {
      alpn.push(utf8Decoder.decode(bytes.subarray(offset, offset + length)));
    } catch {
      return undefined;
    }
    offset += length;
  }
  return alpn.length > 0 ? alpn : undefined;
}

export function encodeQxAlpn(alpn: unknown): string | undefined {
  const protocols = (Array.isArray(alpn) ? alpn : String(alpn ?? "").split(","))
    .map((item) => String(item).trim())
    .filter(Boolean);
  if (protocols.length === 0) return undefined;
  const parts: string[] = [];
  for (const protocol of protocols) {
    const bytes = utf8Encoder.encode(protocol);
    if (bytes.byteLength > 255) return undefined;
    parts.push(bytes.byteLength.toString(16).padStart(2, "0"));
    for (const byte of bytes) {
      parts.push(byte.toString(16).padStart(2, "0"));
    }
  }
  return parts.join("") || undefined;
}

/**
 * Parses comma-separated Quantumult X key=value parameters while keeping unquoted commas inside
 * `password=...` values until the next `,key=` parameter boundary.
 */
export function parseQxParameterPairs(input: string): Map<string, string> {
  const options = new Map<string, string>();
  const text = input.trim();
  let index = 0;
  while (index < text.length) {
    while (index < text.length && (text[index] === "," || /\s/.test(text[index]))) index += 1;
    if (index >= text.length) break;

    const eqIndex = text.indexOf("=", index);
    if (eqIndex <= index) {
      const nextComma = text.indexOf(",", index);
      if (nextComma === -1) break;
      index = nextComma + 1;
      continue;
    }
    const rawKey = text.slice(index, eqIndex).trim().toLowerCase();
    if (!/^[a-z0-9_-]+$/i.test(rawKey)) {
      const nextComma = text.indexOf(",", index);
      if (nextComma === -1) break;
      index = nextComma + 1;
      continue;
    }

    let cursor = eqIndex + 1;
    while (cursor < text.length && /\s/.test(text[cursor]) && text[cursor] !== "\n") cursor += 1;

    let value = "";
    const firstChar = text[cursor];
    if (firstChar === "\"" || firstChar === "'") {
      const quote = firstChar;
      cursor += 1;
      while (cursor < text.length && text[cursor] !== quote) {
        value += text[cursor];
        cursor += 1;
      }
      if (cursor < text.length && text[cursor] === quote) cursor += 1;
      const nextComma = text.indexOf(",", cursor);
      index = nextComma === -1 ? text.length : nextComma + 1;
    } else if (rawKey === "password") {
      const rest = text.slice(cursor);
      const nextParamMatch = /,\s*[a-z0-9_-]+\s*=/i.exec(rest);
      if (nextParamMatch) {
        value = rest.slice(0, nextParamMatch.index).trim();
        index = cursor + nextParamMatch.index + 1;
      } else {
        value = rest.trim();
        index = text.length;
      }
    } else {
      const nextComma = text.indexOf(",", cursor);
      if (nextComma === -1) {
        value = text.slice(cursor).trim();
        index = text.length;
      } else {
        value = text.slice(cursor, nextComma).trim();
        index = nextComma + 1;
      }
    }
    options.set(rawKey, value);
  }
  return options;
}

export function normalizeSurgeClientFingerprint(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  let fingerprint = value.trim().toLowerCase();
  if (!fingerprint) return undefined;
  if (["auto", "none", "apple-26", "chromium-155"].includes(fingerprint)) return fingerprint;
  const family = fingerprint
    .replace(/^hello/, "")
    .split(/[-_]/, 1)[0]
    .replace(/([a-z])\d+$/, "$1");
  if (["chrome", "edge", "android", "360", "qq"].includes(family)) return "chromium-155";
  if (["safari", "ios"].includes(family)) return "apple-26";
  if (["firefox", "golang", "random", "randomized", "randomizedalpn", "randomizednoalpn"].includes(family)) {
    return "auto";
  }
  return undefined;
}

export function normalizeVlessEncryption(value: unknown): string | undefined {
  if (value === undefined || value === null) return undefined;
  const encryption = String(value).trim();
  if (!encryption || encryption.toLowerCase() === "none") return undefined;
  return encryption;
}

export function isValidEgernVlessEncryption(encryption: string): boolean {
  const [method, mode, rtt, ...settings] = encryption.split(".");
  return (
    method === "mlkem768x25519plus"
    && ["native", "xorpub", "random"].includes(mode)
    && ["0rtt", "1rtt"].includes(rtt)
    && settings.some((part) => Boolean(part) && !/^-?\d+-\d+-\d+$/.test(part))
  );
}

export function getEchConfigList(proxy: ProxyNode): string | undefined {
  const direct = proxy._echConfigList ?? proxy["ech-config"];
  if (typeof direct === "string" && direct.trim()) return direct.trim();
  const echOpts = proxy["ech-opts"];
  if (echOpts && typeof echOpts === "object" && !Array.isArray(echOpts)) {
    const config = (echOpts as Record<string, unknown>).config;
    if (typeof config === "string" && config.trim()) return config.trim();
  }
  return undefined;
}

export function parseXhttpExtra(raw: string | null): Record<string, unknown> | undefined {
  if (!raw || !raw.trim()) return undefined;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
    return undefined;
  } catch {
    return undefined;
  }
}

export function getXhttpHost(xhttpOpts: Record<string, unknown> | undefined): string | undefined {
  if (!xhttpOpts) return undefined;
  if (typeof xhttpOpts.host === "string" && xhttpOpts.host.trim()) return xhttpOpts.host.trim();
  const headers = xhttpOpts.headers;
  if (headers && typeof headers === "object" && !Array.isArray(headers)) {
    for (const [key, value] of Object.entries(headers as Record<string, unknown>)) {
      if (/^host$/i.test(key) && typeof value === "string" && value.trim()) return value.trim();
    }
  }
  return undefined;
}

export function sanitizeSurgeName(name: string): string {
  return name
    .replace(/[=,\r\n]/g, " ")
    .replace(/(^|\s)(?:[#;]|\/\/)+/g, "$1")
    .replace(/\s+/g, " ")
    .trim() || "proxy";
}

export function sanitizeQxName(name: string): string {
  return name.replace(/[=,;\r\n]/g, " ").replace(/\s+/g, " ").trim() || "proxy";
}

export function isValidMieruPortSpec(port: string): { isRange: boolean; start: number; end: number } | undefined {
  const match = /^(\d+)(?:-(\d+))?$/.exec(port);
  if (!match) return undefined;
  const start = Number(match[1]);
  const end = Number(match[2] ?? match[1]);
  if (!(start >= 1 && start <= end && end <= 65535)) return undefined;
  return { isRange: port.includes("-"), start, end };
}

export function utf8ByteLengthOf(value: string): number {
  return utf8Encoder.encode(value).byteLength;
}

export function safeDecodeComponent(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export function uriUserInfoAuth(url: URL): string {
  return url.password
    ? `${safeDecodeComponent(url.username)}:${safeDecodeComponent(url.password)}`
    : safeDecodeComponent(url.username);
}

export function isLikelyJsonSubscription(text: string): boolean {
  if (/^\s*\{/.test(text)) return true;
  // Avoid treating Surge/Loon INI files starting with `[Proxy]` or `[General]` as JSON5 arrays.
  return /^\s*\[\s*(?:\{|\]|"|'|\d|-|true\b|false\b|null\b)/i.test(text);
}
