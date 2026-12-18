# v1.2.0

Tone UI full alignment, ACL4SSR ruleset fixes, Deploy Button fixes, and Shadowrocket named subscription links.

## Highlights

- **Full Tone UI Alignment (TN-BRAND-111)**: Migrated the entire Vue 3 admin workbench (`/subs`, `/tools`, `/my`, `/edit/*`, `/preview`, and all dialogs/popups) to Radix Sand 90/9/1 Light & Dark surfaces, Pure Ink primary actions, unified Apple G² geometry, accessible `:focus-visible` rings, mobile 16px input ergonomics, and distinct monochrome icons for remote sources, local nodes, and collections.
- **Built-in ACL4SSR Templates Fixed (#20)**: Added `format: text` to all `.list` rule-providers and corrected `SteamCN` to `Clash/Ruleset/SteamCN.list` in `acl4ssr-mihomo` and `acl4ssr-mihomo-no-emoji`.
  > **Routing Notice**: Previously, `.list` rule-providers loaded 0 rules in Mihomo due to missing `format: text`. After upgrading, Microsoft, Apple, ad-block, streaming, and China domain/IP rule-providers will actively match traffic according to the template's proxy groups.
- **Deploy to Cloudflare Button Fixed (#18)**: Restored an empty-value root `.dev.vars.example` so Cloudflare prompts for blank required `SUB_STORE_ADMIN_TOKEN` and `SUB_STORE_PUBLIC_DOWNLOAD_TOKEN` fields without prefilling placeholders, and removed empty `SUB_STORE_PUBLIC_DOWNLOAD_HOSTS` from `wrangler.jsonc` `vars` so it is no longer required during one-click setup.
- **Shadowrocket Named Import Links (#19)**: `/api/link/*?target=shadowrocket` now returns `importUrl` (`sub://Base64(url)#URL-encoded-name`, with full Chinese remark support) used when copying Shadowrocket links, while keeping `url` as a standard HTTPS link so in-browser preview works reliably.
- **Form Submit Fixes**: Fixed click submission on `/tools` (Create Share Link) and `/my` (Save Request Settings) where NutUI `<nut-button>` renders a `<view>` element instead of a native `<button>`.
- **Worker & Auth Hardening**: Tightened subscription parsing, output rendering, download/admin authentication, and added regression coverage across 73 Worker/D1 tests.

## Upgrade

Keep your existing Worker, D1 database, and Worker Secrets. Pull the latest `main` and deploy normally:

```bash
git pull --ff-only
pnpm run install:cloudflare
```

Deploy Button repository copies do not receive upstream releases automatically. See `docs/upgrading.md` before syncing upstream changes into your deployed copy.

No new D1 migration is required for v1.2.0.
