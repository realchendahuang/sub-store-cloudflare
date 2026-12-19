# v1.3.0

Upstream Sub-Store protocol and client compatibility updates (Snell v4/v5/v6, VLESS XHTTP/Surge/Surfboard, QX Hysteria 2, Mieru URI, parser/sanitizer fixes) plus Tone UI polish and copy minimalism.

## Highlights

- **Snell v4 / v5 / v6 Support**: Added named-line parsing (`mode`, `udp-port`, `userkey`, `obfs-opts`), Snell v6 PSK (12–255 UTF-8 bytes) and `mode` validation, and rendering for Mihomo/Stash, Surge/Surge Mac, Surfboard, Loon (v4/v5), Egern, and sing-box (v5 mapped to v4).
- **VLESS / XHTTP / HTTPUpgrade / REALITY / ECH / `vcn`**: Added URI round-tripping for `xhttp` (`mode`, `path`, `host`, `extra`), `ech`, `vcn`, `pqv` (`reality-mldsa65-verify`), `support-x25519mlkem768`, and AnyTLS `disable-reuse` / `client-metadata`; extended Surge/Surfboard VLESS, Loon `grpc`/`xhttp`/`encryption`, and Egern `http_upgrade`/`grpc`/`xhttp`/`encryption`; scoped Mihomo XHTTP `download-settings` empty `reality-opts` injection strictly to non-native configs.
- **Quantumult X Hysteria 2 & Mieru**: Added QX `hysteria2` (`salamander` / `gecko`, port hopping, TLS options), Loon `gecko-password`, and `mierus://` URI / named-line parsing with URI, Loon, and QX export.
- **sing-box & Client Fixes**: Added sing-box WireGuard `allowed-ips` normalization, Hysteria 2 `bbr_profile`/`disable_chrome_parrot`, AnyTLS `client_metadata`, TUIC TLS `alpn`, string `_domain_resolver`, Surge Mac SSH `host-key`, TUIC URI `alpn`, QX comma-safe passwords, QX hex `tls-alpn` and `tls-verification`, stronger Surge/Surfboard/QX name sanitization, Surge/Loon INI detection, `masque-surge` Mihomo filtering, `isTargetCompatible` alignment, `regex-sort` rank caching, and remote `accept: "*/*"` headers.
- **Tone UI Polish & Minimalism**: Refined Radix Sand Light/Dark tokens, removed redundant helper copy across `/tools`, `/my`, and `/subs`, improved accessibility labels and close controls, and cleaned up unused `collectionSubs.svg` and `singleSubs.svg` assets (100/100 visual verification across desktop/mobile light/dark).
- **Verification**: 87/87 Worker tests passing (including 14 new upstream-compatibility tests), Worker gzip bundle `126.69 KiB` (well within Free limits), and `check:locales` / frontend production build passing.

## Upgrade

Keep your existing Worker, D1 database, and Worker Secrets. Pull the latest `main` and deploy normally:

```bash
git pull --ff-only
pnpm run install:cloudflare
```

Deploy Button repository copies do not receive upstream releases automatically. See `docs/upgrading.md` before syncing upstream changes into your deployed copy.

No new D1 migration is required for v1.3.0.
