# Changelog

All notable changes to this project will be documented in this file.

This project follows semantic versioning where practical.

## [Unreleased]

## [1.3.1] - 2026-12-20

### Security

- Resolved all 60 production dependency audit vulnerabilities (down to `0` across low/moderate/high/critical via `pnpm audit --prod`): upgraded `vue` (`^3.5.48`), `vue-i18n` (`^11.5.2`, explicit `legacy: false`), `axios` (`^1.22.0`), `js-yaml` (`^4.3.3`), and `hono` (`^4.13.27`), and added `pnpm-workspace.yaml` overrides for `brace-expansion@^5`, `follow-redirects`, `glob@^13` (`^14.0.9`), `minimatch@^10` (`^11.0.19`), `nanoid@^3`, `postcss`, `semver@^7`, and `source-map-js`.

### Fixed

- Removed duplicate `cloudflare/pnpm-workspace.yaml` so `pnpm --dir cloudflare` resolves through the single root workspace lockfile and `pnpm run check:worker` (`types:check`) passes cleanly with zero Wrangler version drift.
- Cleared all 81 Worker `oxlint` warnings down to `0 warnings, 0 errors` (preserving error `cause` in `scripts.ts`, tightening union types in `types.ts` with `(string & {})`, removing redundant assertions/conversions, hoisting test helpers, and allowing upstream underscore-prefixed proxy fields in `.oxlintrc.json`).
- Added `.tone/` to root `.gitignore` for clean working-tree status.

## [1.3.0] - 2026-12-20

### Added

- Synced upstream `sub-store-org/Sub-Store` protocol and client compatibility updates into the Cloudflare-native Worker without runtime `eval()` or extra dependencies (via `cloudflare/src/lib/protocol-helpers.ts`):
  - **Snell v4 / v5 / v6**: Named-line parsing (`mode`, `udp-port`, `userkey`, `obfs-opts`), Snell v6 PSK (12–255 UTF-8 bytes) and `mode` validation, and output across Mihomo/Stash, Surge/Surge Mac, Surfboard, Loon (v4/v5), Egern, and sing-box (v5 mapped to v4).
  - **VLESS / XHTTP / HTTPUpgrade / REALITY / ECH / `vcn`**: URI parsing and round-trip support for `xhttp` (`mode`, `path`, `host`, `extra`), `ech`, `vcn`, `pqv` (`reality-mldsa65-verify`), `support-x25519mlkem768`, and AnyTLS `disable-reuse` / `client-metadata`; added Surge/Surfboard VLESS output (with `client-fingerprint` normalization, `ech-config`, `server-cert-verify-name`, and `ws-http-upgrade`), Loon `grpc`/`xhttp`/`encryption`, and Egern `http_upgrade`/`http_upgrade_tls`/`grpc`/`xhttp`/`encryption`.
  - **Hysteria 2 & Mieru**: Added Quantumult X `hysteria2` (`salamander` / `gecko` with 4-byte password validation, `port-hopping`, `port-hopping-interval`, TLS pin/session flags), Loon `gecko-password`, and `mierus://` URI (single/multi-port and `port-range`) plus named-line parsing with URI, Loon, and Quantumult X export.
  - **sing-box & Client Parity**: Added sing-box Hysteria 2 `bbr_profile` / `disable_chrome_parrot`, AnyTLS `client_metadata`, WireGuard comma-separated `allowed-ips` normalization, TUIC TLS `alpn`, and string `_domain_resolver` handling; added `host-key` output for Surge Mac SSH and `alpn` for TUIC URI.

### Fixed

- Hardened Surge/Surfboard proxy-name sanitization (`=`, `,`, leading/whitespace `#`, `;`, `//`, collapsed whitespace) and Quantumult X tag sanitization (`=`, `,`, `;`, newlines).
- Preserved colons in unencoded Trojan/AnyTLS URI passwords, preserved commas in unquoted Quantumult X `password=` values, and added hex `tls-alpn` and non-boolean `tls-verification` (`name-cert-verify`) round-tripping for Quantumult X.
- Fixed Base64 detection for `snell`/`ssh`/`h2-connect`/`mieru`/`hysteria2` lines, avoided misclassifying `[Proxy]`/`[General]` Surge/Loon INI files as JSON5, and used the first host entry for VMess `servername` while retaining all `h2-opts.host` entries.
- Aligned `isTargetCompatible` with actual producers (`loon`, `egern`, `surfboard`, `qx`, `surge`, `surge-mac`, `sing-box`), filtered `masque-surge` and invalid Snell v6 from Mihomo/Stash output, and restricted Mihomo XHTTP `download-settings` empty `reality-opts` injection to non-native configs while stripping the internal `_mihomo_xhttp_download` marker.
- Added rank-map caching to `regex-sort` and sent `accept: "*/*"` on remote subscription fetches.

### Changed

- Refined Tone UI (TN-BRAND-111) styling, spacing, accessibility labels, and copy minimalism across the Vue 3 workbench (verified across light/dark desktop and mobile viewports at 100/100 alignment with 0 motion audit errors), and removed unused `collectionSubs.svg` and `singleSubs.svg` assets.

## [1.2.0] - 2026-12-18

### Added

- Aligned the entire Vue 3 admin interface to **Tone UI (TN-BRAND-111)** with Radix Sand 90/9/1 Light/Dark surfaces, Pure Ink primary controls, Apple G² radii, consistent button geometry, keyboard focus rings, and system font stack without external font hotlinking.
- Added named Shadowrocket subscription import links (`sub://Base64(url)#remark`, supporting Chinese names) via `importUrl` on `/api/link/*?target=shadowrocket` while keeping `url` as a standard HTTPS URL so web previews continue to work (#19).
- Distinguished default subscription cards on `/subs` with monochrome semantic icons for remote sources, local nodes, and collections, and compacted the empty converter output area on `/tools` so scoped share links appear above the fold.

### Fixed

- Fixed built-in `acl4ssr-mihomo` and `acl4ssr-mihomo-no-emoji` templates by setting `format: text` on all `.list` rule-providers and updating `SteamCN` to `Clash/Ruleset/SteamCN.list` (#20). Note: these 16 ACL4SSR rule-providers now load their real rule counts in Mihomo/Stash, so routing behavior for Microsoft, ads, streaming, and domestic sites will take effect as intended.
- Fixed the Deploy to Cloudflare button experience by restoring an empty-value root `.dev.vars.example` (so Cloudflare prompts for `SUB_STORE_ADMIN_TOKEN` and `SUB_STORE_PUBLIC_DOWNLOAD_TOKEN` without prefilling public placeholders) and removing the empty `SUB_STORE_PUBLIC_DOWNLOAD_HOSTS` default from `wrangler.jsonc` (#18).
- Fixed NutUI form submit buttons on `/tools` (Create Share Link) and `/my` (Save Request Settings) by binding explicit `@click` handlers alongside `@submit.prevent`.
- Tightened subscription parsing, output rendering, authentication, and token-entry handling with expanded Worker/D1 regression tests.

### Changed

- Adopted the Oxc + tsrs linting/typechecking toolchain for faster local Worker checks and removed unused frontend icon assets.

## [1.1.0] - 2026-07-11

### Added

- Added a guided interactive CLI setup, an explicit empty quick-install mode, and cross-platform deployment token generation.
- Added a first-run admin checklist for Source, Collection, and client-link creation.
- Added five-minute quick-start and upgrade guides for Deploy Button, Agent/CLI, D1 migrations, backup, and rollback.
- Added installer helper tests and a deployment-experience release check.

### Changed

- Rebuilt the Chinese and English README files around a three-step ordinary-user deployment path.
- Non-interactive installs without private setup now stop before deployment instead of risking example source import.
- Deploy Button documentation now explains repository copies, required secrets, and upstream upgrade behavior.

### Security

- Removed the root `.dev.vars.example` that caused Cloudflare's Deploy form to prefill public placeholder values for required Worker Secrets.

## [1.0.0] - 2026-07-11

### Added

- Added JSON5 subscription input, a distinct Surge Mac output target, and structured Snell, SSH, and HTTP/2 CONNECT client-line compatibility.
- Added authenticated one-shot proxy/subscription conversion and Mihomo, Surge, Loon, and Quantumult X rule conversion APIs plus an admin Tools page.
- Added allowlisted remote subscription metadata propagation, hashed Cache API keys, configurable edge-cache TTL, forced refresh, conditional requests, and stale-on-error fallback.
- Added scoped download grants with one-time plaintext tokens, D1-stored SHA-256 hashes, target restrictions, expiration, revocation, and deployment-token compatibility.
- Added a bounded 50-entry recycle bin for deleted sources, collections, custom templates, and scoped download grants.
- Added configurable HTTPS node IP, location, organization, and ASN lookup from the preview node panel.
- Added an upstream compatibility matrix and a D1 migration for the new compatibility resources.

### Changed

- Repositioned the project as a tested Cloudflare-native compatibility edition while keeping Workers Static Assets + Worker API + D1 + Worker Secrets.
- Updated product and Agent boundaries to preserve scoped private links and the bounded recycle bin while continuing to reject public sharing, unbounded archives, runtime scripts, files, artifacts, queues, cron, and persistent logs.
- Download responses now propagate safe subscription metadata and expose a non-sensitive edge-cache status header.

### Verification

- Added rule conversion, JSON5, Surge Mac, response metadata, scoped authorization, and recycle/restore tests.
- Kept the full release gate, dry-run bundle measurement, startup profiling, and deployed smoke verification as release requirements.

## [0.3.0] - 2026-07-11

### Added

- Added build-time JavaScript Filter / Operator support without runtime `eval()` or `new Function()`.
- Added code-owned script metadata at `/api/scripts`, metadata-driven admin UI controls, and two Free-verified built-ins: TLS fingerprint and name regex filter.
- Added gitignored personal script manifests and source directories that the Agent/CLI installer compiles into the Worker registry.
- Added Worker/D1 integration coverage for script metadata, validation, execution, arguments, unavailable scripts, and per-stage limits.

### Changed

- Aligned source and collection validation, immutable IDs, partial updates, and empty-collection membership semantics across the Worker, frontend, installer, and documentation.
- Removed the advertised `surge-mac` target because it had no independent renderer; use `surge` or a supported YAML target instead.

### Documentation

- Documented Free-compatible build-time JavaScript filters and operators, personal deployment steps, upstream compatibility levels, security boundaries, and performance gates.

## [0.2.0] - 2026-07-10

### Added

- Added Workers runtime and D1 migration integration tests for auth, storage restore, downloads, parsers, and payload limits.
- Added a real `wrangler dev` startup smoke test and production dependency audits to the release gate.
- Added bounded readers for API bodies, remote subscriptions, flow metadata, and DoH responses.

### Changed

- Moved built-in routing templates from D1 seed rows into Worker-owned code so template fixes reach existing deployments immediately.
- Removed request-time schema creation and default seeding; D1 migrations are now the only schema path.
- Consolidated the repository into one pnpm workspace and one root lockfile.
- Updated Wrangler, Workers types, Hono, Axios, Vite, Vue tooling, TypeScript, and YAML dependencies.
- Lazy-loaded the settings route and CodeMirror editor, and removed redundant precompression output.
- Updated Wrangler compatibility settings to `2026-07-08` with `nodejs_compat` across all generated and checked configs.

### Security

- Added CSP, frame denial, no-referrer, no-sniff, and permissions-policy response headers.
- Changed unhandled failures to structured server logs plus generic client-facing 500 responses.
- Removed the admin token from the browser URL after ingest and changed backup export to authenticated blob download.
- Stopped the installer from printing private D1 database IDs and strengthened ignored-file privacy verification.

### Documentation

- Documented the new runtime limits, code-owned template model, release checks, and header-authenticated backup export.

## [0.1.1] - 2026-06-28

### Changed

- Removed repository GitHub Actions and Dependabot so the upstream project does not depend on GitHub automation.
- Kept lightweight GitHub issue forms and a pull request template for contributor intake; they do not run CI/CD.
- Clarified that the Cloudflare Deploy Button is the Cloudflare-hosted template import path, while `pnpm run install:cloudflare` is the local Agent/CLI deployment path.
- Updated Worker compatibility dates and documented the Node 22 + pnpm local development baseline.

### Verification

- Local release checks and Wrangler dry-run deployment remain the release gate.

## [0.1.0] - 2026-06-28

### Added

- Cloudflare-native Worker application with Static Assets, Worker API, D1, and Worker Secrets.
- Source and collection management for remote subscription URLs and local node text.
- Node filters for include/exclude, rename, delete-field, dedupe, sort, regex-sort, flag handling, quick options, and DNS resolve workflows.
- Built-in routing templates for Mihomo-compatible YAML output.
- Output targets for Mihomo, Stash, Surge, Surfboard, Loon, Egern, Shadowrocket, Quantumult X, sing-box, v2ray, URI, and JSON.
- Preview, backup/restore, temporary `url` / `content` / `ua` conversion parameters, and subscription usage metadata.
- Deploy to Cloudflare button support with root `wrangler.jsonc`.
- Agent/CLI installer via `pnpm run install:cloudflare`.
- Release checks for Worker/frontend builds, agent setup, deployment config, worker contract, module format, open-source hygiene, and git history privacy.

### Documentation

- Added deployment, AI agent install, architecture, and product-scope documentation.
- Added contributing, support, security, code of conduct, release notes, and local release checks.
