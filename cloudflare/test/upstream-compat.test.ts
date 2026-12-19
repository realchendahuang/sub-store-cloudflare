import { afterEach, describe, expect, it, vi } from "vitest";
import { parse as parseYaml } from "yaml";
import {
  buildSubscription,
  buildSubscriptionResult,
  convertSubscriptionContent,
  isTargetCompatible,
  validateSubscriptionContent,
} from "../src/lib/subscription";
import {
  decodeQxAlpn,
  encodeQxAlpn,
  isValidSnellV6Psk,
  normalizeSurgeClientFingerprint,
  parseQxParameterPairs,
  sanitizeQxName,
  sanitizeSurgeName,
} from "../src/lib/protocol-helpers";

const UUID = "00000000-0000-4000-8000-000000000002";

function toBase64(text: string) {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

function asNodes(content: string): Array<Record<string, unknown>> {
  return validateSubscriptionContent(content);
}

describe("upstream Sub-Store compatibility and fixes", () => {
  afterEach(() => vi.restoreAllMocks());

  it("sanitizes Surge/Surfboard and QX names beyond commas and equals", () => {
    expect(sanitizeSurgeName("HK=01, ;comment #tag //note")).toBe("HK 01 comment tag note");
    expect(sanitizeQxName("HK=01, ;tag\nline2")).toBe("HK 01 tag line2");
  });

  it("preserves colons in unencoded Trojan and AnyTLS URI passwords", () => {
    const nodes = asNodes([
      `trojan://user:pass@example.com:443?sni=example.com#Trojan`,
      `anytls://user:secret@example.com:443?sni=example.com#AnyTLS`,
    ].join("\n"));
    expect(nodes[0].password).toBe("user:pass");
    expect(nodes[1].password).toBe("user:secret");
  });

  it("parses Base64-wrapped snell/ssh/h2-connect lines and Surge/Loon INI headers", () => {
    const wrapped = toBase64([
      "SnellNode=snell,1.2.3.4,443,psk=123456789012,version=6,mode=default",
      "SshNode=ssh,1.2.3.4,22,username=root,password=secret,host-key=ssh-ed25519",
      "H2Node=h2-connect,1.2.3.4,443,username=u,password=p,tls=true,sni=h2.example.com",
    ].join("\n"));
    const fromB64 = validateSubscriptionContent(wrapped);
    expect(fromB64.map((n) => n.type)).toEqual(["snell", "ssh", "h2-connect"]);

    const ini = [
      "[Proxy]",
      "TrojanNode=trojan,1.2.3.4,443,password=pw,sni=t.example.com",
    ].join("\n");
    const fromIni = validateSubscriptionContent(ini);
    expect(fromIni).toHaveLength(1);
    expect(fromIni[0].name).toBe("TrojanNode");
  });

  it("uses first host for VMess servername when host is an array and preserves all h2 hosts", async () => {
    const vmessPayload = toBase64(JSON.stringify({
      v: "2",
      ps: "VMess H2",
      add: "1.2.3.4",
      port: "443",
      id: UUID,
      aid: "0",
      net: "h2",
      host: ["a.example.com", "b.example.com"],
      path: "/h2",
      tls: "tls",
    }));
    const [node] = asNodes(`vmess://${vmessPayload}`);
    expect(node.servername).toBe("a.example.com");
    expect((node["h2-opts"] as { host: string[] }).host).toEqual(["a.example.com", "b.example.com"]);

    const uriOut = await buildSubscription({
      source: { id: "v", name: "v", type: "local", url: "", content: `vmess://${vmessPayload}` },
      sources: [],
      requestUrl: new URL("https://example.com/download/source/v/uri"),
      target: "uri",
    });
    const decoded = JSON.parse(atob(uriOut.slice("vmess://".length))) as { host: string };
    expect(decoded.host).toBe("a.example.com,b.example.com");
  });

  it("aligns isTargetCompatible with actual producers and filters masque-surge for Mihomo/Stash", () => {
    expect(isTargetCompatible({ name: "m", type: "masque-surge" }, "mihomo")).toBe(false);
    expect(isTargetCompatible({ name: "m", type: "masque-surge" }, "stash")).toBe(false);
    expect(isTargetCompatible({ name: "t", type: "tuic" }, "loon")).toBe(false);
    expect(isTargetCompatible({ name: "w", type: "wireguard" }, "loon")).toBe(false);
    expect(isTargetCompatible({ name: "s", type: "snell", version: 5, psk: "secret" }, "loon")).toBe(true);
    expect(isTargetCompatible({ name: "v", type: "vless" }, "egern")).toBe(true);
    expect(isTargetCompatible({ name: "w", type: "wireguard" }, "egern")).toBe(true);
    expect(isTargetCompatible({ name: "s", type: "snell", version: 6, psk: "123456789012" }, "surfboard")).toBe(true);
    expect(isTargetCompatible({ name: "h", type: "hysteria2" }, "qx")).toBe(true);
    expect(isTargetCompatible({ name: "m", type: "mieru" }, "qx")).toBe(true);
  });

  it("preserves commas in QX passwords and round-trips QX tls-alpn hex and tls-verification", async () => {
    const parsed = parseQxParameterPairs("method=aes-256-gcm, password=pa,ss,word, tls-alpn=02683208687474702f312e31, tls-verification=verify.example.com, tag=QX");
    expect(parsed.get("password")).toBe("pa,ss,word");
    expect(decodeQxAlpn(parsed.get("tls-alpn"))).toEqual(["h2", "http/1.1"]);
    expect(encodeQxAlpn(["h2", "http/1.1"])).toBe("02683208687474702f312e31");

    const qxLine = "trojan=example.com:443,password=pa,ss,word,over-tls=true,tls-host=sni.example.com,tls-alpn=02:68:32,tls-verification=cert.example.com,tag=QX-Test";
    const [node] = asNodes(qxLine);
    expect(node.password).toBe("pa,ss,word");
    expect(node.alpn).toEqual(["h2"]);
    expect(node["name-cert-verify"]).toBe("cert.example.com");

    const rendered = await convertSubscriptionContent({ content: qxLine, target: "qx" });
    expect(rendered.content).toContain("tls-alpn=02:68:32");
    expect(rendered.content).toContain("tls-verification=cert.example.com");
  });

  it("supports QX Hysteria2 with salamander/gecko and validates short Gecko passwords", async () => {
    const hy2 = "hysteria2://pw@example.com:443?sni=hy.example.com&obfs=gecko&obfs-password=gecko123&alpn=h3&mport=5000-6000#HY2-Gecko";
    const qxOut = await convertSubscriptionContent({ content: hy2, target: "qx" });
    expect(qxOut.content).toContain("hysteria2=example.com:443");
    expect(qxOut.content).toContain("gecko-password=gecko123");
    expect(qxOut.content).toContain("port-hopping=5000-6000");
    expect(qxOut.content).toContain("tls-alpn=026833");

    const loonOut = await convertSubscriptionContent({ content: hy2, target: "loon" });
    expect(loonOut.content).toContain("gecko-password=gecko123");

    const parsedQxHy2 = asNodes(qxOut.content);
    expect(parsedQxHy2[0].type).toBe("hysteria2");
    expect(parsedQxHy2[0].obfs).toBe("gecko");
    expect(parsedQxHy2[0]["obfs-password"]).toBe("gecko123");
  });

  it("supports Snell v4/v5/v6 across Surge, Surfboard, Loon, Egern, Mihomo, and sing-box", async () => {
    expect(isValidSnellV6Psk("short")).toBe(false);
    expect(isValidSnellV6Psk("123456789012")).toBe(true);

    const snellV6 = JSON.stringify([
      { name: "Snell6", type: "snell", server: "1.2.3.4", port: 443, version: 6, psk: "123456789012", mode: "unshaped", "udp-port": 444, userkey: "uk" },
    ]);
    expect((await convertSubscriptionContent({ content: snellV6, target: "surge" })).content).toContain("version=6,mode=unshaped,udp-port=444");
    expect((await convertSubscriptionContent({ content: snellV6, target: "surfboard" })).content).toContain("version=6,mode=unshaped");
    expect((await convertSubscriptionContent({ content: snellV6, target: "egern" })).content).toContain("mode: unshaped");
    expect((await convertSubscriptionContent({ content: snellV6, target: "mihomo" })).content).toContain("version: 6");

    const sbV6 = JSON.parse((await convertSubscriptionContent({ content: snellV6, target: "sing-box" })).content) as {
      outbounds: Array<Record<string, unknown>>;
    };
    const out6 = sbV6.outbounds.find((item) => item.type === "snell");
    expect(out6?.version).toBe(6);
    expect(out6?.userkey).toBe("uk");
    expect(out6?.mode).toBe("unshaped");

    const invalidV6 = JSON.stringify([
      { name: "BadSnell6", type: "snell", server: "1.2.3.4", port: 443, version: 6, psk: "short", obfs: "http" },
    ]);
    await expect(convertSubscriptionContent({ content: invalidV6, target: "mihomo" })).rejects.toThrow("No supported nodes");

    const snellV5 = JSON.stringify([
      { name: "Snell5", type: "snell", server: "1.2.3.4", port: 443, version: 5, psk: "secret", "obfs-opts": { mode: "http", host: "example.com" } },
    ]);
    expect((await convertSubscriptionContent({ content: snellV5, target: "loon" })).content).toContain("obfs=http,obfs-host=example.com");
    const sbV5 = JSON.parse((await convertSubscriptionContent({ content: snellV5, target: "sing-box" })).content) as {
      outbounds: Array<Record<string, unknown>>;
    };
    expect(sbV5.outbounds.find((item) => item.type === "snell")?.version).toBe(4);
  });

  it("supports VLESS XHTTP, REALITY pqv/mlkem, ECH, vcn, and encryption across targets", async () => {
    expect(normalizeSurgeClientFingerprint("chrome131")).toBe("chromium-155");
    expect(normalizeSurgeClientFingerprint("safari")).toBe("apple-26");
    expect(normalizeSurgeClientFingerprint("firefox")).toBe("auto");

    const uri = `vless://${UUID}@example.com:443?type=xhttp&mode=packet-up&path=%2Fxh&host=cdn.example.com&security=reality&pbk=PUBKEY&sid=abcd&pqv=QUJD&support-x25519mlkem768=1&sni=www.example.com&fp=chrome&vcn=verify.example.com&encryption=mlkem768x25519plus.native.0rtt.KEY#VLESS-XH`;
    const [node] = asNodes(uri);
    expect(node.network).toBe("xhttp");
    expect((node["xhttp-opts"] as Record<string, unknown>).mode).toBe("packet-up");
    expect((node["reality-opts"] as Record<string, unknown>)["support-x25519mlkem768"]).toBe(true);
    expect(node._pqv).toBe("QUJD");

    const surge = await convertSubscriptionContent({ content: uri, target: "surge" });
    expect(surge.content).toContain("=vless,example.com,443");
    expect(surge.content).toContain("xhttp=true,xhttp-mode=packet-up,xhttp-path=/xh,xhttp-host=cdn.example.com");
    expect(surge.content).toContain("reality-mldsa65-verify=QUJD");
    expect(surge.content).toContain("client-fingerprint=chromium-155");

    const surfboard = await convertSubscriptionContent({ content: uri, target: "surfboard" });
    expect(surfboard.content).toContain("=vless,example.com,443");
    expect(surfboard.content).toContain("encryption=mlkem768x25519plus.native.0rtt.KEY");

    const loon = await convertSubscriptionContent({ content: uri, target: "loon" });
    expect(loon.content).toContain("transport=xhttp");
    expect(loon.content).toContain("xhttp-mode=packet-up");
    expect(loon.content).toContain("encryption=mlkem768x25519plus.native.0rtt.KEY");

    const egern = await convertSubscriptionContent({ content: uri, target: "egern" });
    expect(egern.content).toContain("encryption: mlkem768x25519plus.native.0rtt.KEY");
    expect(egern.content).toContain("xhttp:");

    const uriRoundTrip = await convertSubscriptionContent({ content: uri, target: "uri" });
    expect(uriRoundTrip.content).toContain("type=xhttp");
    expect(uriRoundTrip.content).toContain("vcn=verify.example.com");
    expect(uriRoundTrip.content).toContain("pqv=QUJD");
    expect(uriRoundTrip.content).toContain("support-x25519mlkem768=1");
  });

  it("blocks Mihomo XHTTP download-settings REALITY inheritance only for non-native configs", async () => {
    const jsonInput = JSON.stringify([{
      name: "NonNative",
      type: "vless",
      server: "a.example.com",
      port: 443,
      uuid: UUID,
      network: "xhttp",
      tls: true,
      "reality-opts": { "public-key": "UP_KEY" },
      "xhttp-opts": {
        path: "/up",
        "download-settings": { server: "b.example.com", port: 443, tls: true },
      },
    }]);
    const yamlOut = (await convertSubscriptionContent({ content: jsonInput, target: "mihomo" })).content;
    const parsed = parseYaml(yamlOut.split("\n").slice(2).join("\n")) as {
      proxies: Array<{ "xhttp-opts": { "download-settings": { "reality-opts"?: { "public-key": string } } } }>;
    };
    expect(parsed.proxies[0]["xhttp-opts"]["download-settings"]["reality-opts"]?.["public-key"]).toBe("");

    const nativeYaml = [
      "proxies:",
      "  - name: Native",
      "    type: vless",
      "    server: a.example.com",
      "    port: 443",
      `    uuid: ${UUID}`,
      "    network: xhttp",
      "    tls: true",
      "    reality-opts:",
      "      public-key: UP_KEY",
      "    xhttp-opts:",
      "      path: /up",
      "      download-settings:",
      "        server: b.example.com",
      "        port: 443",
      "        tls: true",
    ].join("\n");
    const nativeOut = (await convertSubscriptionContent({ content: nativeYaml, target: "mihomo" })).content;
    expect(nativeOut).not.toContain("_mihomo_xhttp_download");
    const nativeParsed = parseYaml(nativeOut.split("\n").slice(2).join("\n")) as {
      proxies: Array<{ "xhttp-opts": { "download-settings": { "reality-opts"?: unknown } } }>;
    };
    expect(nativeParsed.proxies[0]["xhttp-opts"]["download-settings"]["reality-opts"]).toBeUndefined();
  });

  it("supports Mieru URI parsing and Loon/QX/URI export", async () => {
    const mieruUri = "mierus://alice:secret@example.com?port=2012-2015&protocol=TCP&port=2016&protocol=UDP&multiplexing=MULTIPLEXING_HIGH&traffic-pattern=CAA#MieruNode";
    const nodes = asNodes(mieruUri);
    expect(nodes).toHaveLength(2);
    expect(nodes[0]["port-range"]).toBe("2012-2015");
    expect(nodes[1].port).toBe(2016);
    expect(nodes[1].transport).toBe("UDP");

    const uriOut = await convertSubscriptionContent({ content: mieruUri, target: "uri" });
    expect(uriOut.content).toContain("mierus://alice:secret@example.com?port=2012-2015&protocol=TCP");
    const loonOut = await convertSubscriptionContent({ content: mieruUri, target: "loon" });
    expect(loonOut.content).toContain("=mieru,example.com,2012-2015,\"alice\",\"secret\",traffic-pattern=CAA");
    const qxOut = await convertSubscriptionContent({ content: mieruUri, target: "qx" });
    expect(qxOut.content).toContain("mieru=example.com:2012");
  });

  it("supports sing-box WireGuard allowed-ips, Hysteria2 options, AnyTLS metadata, TUIC alpn, and string _domain_resolver", async () => {
    const json = JSON.stringify([
      {
        name: "WG",
        type: "wireguard",
        server: "1.2.3.4",
        port: 51820,
        ip: "10.0.0.2/32",
        "private-key": "priv",
        "public-key": "pub",
        "allowed-ips": "0.0.0.0/0, ::/0",
        _domain_resolver: "local-dns",
      },
      {
        name: "HY2",
        type: "hysteria2",
        server: "hy.example.com",
        port: 443,
        password: "pw",
        "bbr-profile": "aggressive",
        "disable-chrome-parrot": true,
      },
      {
        name: "Any",
        type: "anytls",
        server: "any.example.com",
        port: 443,
        password: "pw",
        "client-metadata": "meta-1",
      },
      {
        name: "Tuic",
        type: "tuic",
        server: "tuic.example.com",
        port: 443,
        uuid: UUID,
        password: "pw",
        alpn: ["h3"],
      },
    ]);
    const sb = JSON.parse((await convertSubscriptionContent({ content: json, target: "sing-box" })).content) as {
      outbounds: Array<Record<string, unknown>>;
    };
    const wg = sb.outbounds.find((o) => o.tag === "WG");
    expect(wg?.allowed_ips).toEqual(["0.0.0.0/0", "::/0"]);
    expect(wg?.domain_resolver).toEqual({ server: "local-dns" });
    const hy2 = sb.outbounds.find((o) => o.tag === "HY2");
    expect(hy2?.bbr_profile).toBe("aggressive");
    expect(hy2?.disable_chrome_parrot).toBe(true);
    const any = sb.outbounds.find((o) => o.tag === "Any");
    expect(any?.client_metadata).toBe("meta-1");
    const tuic = sb.outbounds.find((o) => o.tag === "Tuic");
    expect((tuic?.tls as { alpn?: string[] } | undefined)?.alpn).toEqual(["h3"]);
  });

  it("outputs ssh host-key for surge-mac, alpn for tuic URI, ech/vcn for hy2 URI, and Accept header on remote fetches", async () => {
    const ssh = "SSH=ssh,1.2.3.4,22,username=root,password=pw,host-key=ssh-ed25519";
    expect((await convertSubscriptionContent({ content: ssh, target: "surge-mac" })).content).toContain("host-key=ssh-ed25519");

    const tuic = `tuic://${UUID}:pw@example.com:443?sni=t.example.com&alpn=h3#TuicNode`;
    expect((await convertSubscriptionContent({ content: tuic, target: "uri" })).content).toContain("alpn=h3");

    const hy2 = "hysteria2://pw@example.com:443?sni=h.example.com&ech=ECHDATA&vcn=cert.example.com#Hy2Ech";
    const hy2Uri = (await convertSubscriptionContent({ content: hy2, target: "uri" })).content;
    expect(hy2Uri).toContain("ech=ECHDATA");
    expect(hy2Uri).toContain("vcn=cert.example.com");

    const surgeHy2 = (await convertSubscriptionContent({ content: hy2, target: "surge" })).content;
    expect(surgeHy2).toContain("ech-config=ECHDATA");
    expect(surgeHy2).toContain("server-cert-verify-name=cert.example.com");

    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(tuic, { status: 200 }));
    await buildSubscriptionResult({
      source: { id: "hdr", name: "hdr", type: "remote", url: "https://example.com/sub", content: "" },
      sources: [],
      requestUrl: new URL("https://example.com/download/source/hdr/json"),
      target: "json",
      settings: { remoteCacheTtl: 0 },
    });
    const init = fetchSpy.mock.calls[0]?.[1];
    expect((init?.headers as Record<string, string>)?.accept).toBe("*/*");
  });

  it("keeps regex sort order accurate with duplicate names using rank cache", async () => {
    const content = [
      `trojan://p@1.example.com:443#US-1`,
      `trojan://p@2.example.com:443#HK-1`,
      `trojan://p@3.example.com:443#JP-1`,
      `trojan://p@4.example.com:443#HK-1`,
    ].join("\n");
    const out = await convertSubscriptionContent({
      content,
      target: "json",
      filters: [{ type: "regex-sort", expressions: ["^HK", "^JP"], direction: "asc" }],
    });
    const parsed = JSON.parse(out.content) as { proxies: Array<{ name: string }> };
    expect(parsed.proxies.map((p) => p.name)).toEqual(["HK-1", "HK-1-2", "JP-1", "US-1"]);
  });
});
