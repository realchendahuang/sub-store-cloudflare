# v1.3.1

Zero production dependency vulnerabilities, up-to-date Worker types, and zero Worker lint warnings.

## Highlights

- **Zero Audit Vulnerabilities**: Upgraded `vue` (`^3.5.48`), `vue-i18n` (`^11.5.2`, with `legacy: false`), `axios` (`^1.22.0`), `js-yaml` (`^4.3.3`), and `hono` (`^4.13.27`), plus patched transitive overrides in `pnpm-workspace.yaml` (`brace-expansion`, `follow-redirects`, `glob`, `minimatch`, `nanoid`, `postcss`, `semver`, `source-map-js`). `pnpm audit --prod` now reports `No known vulnerabilities found` (down from 60).
- **Workspace, Types & Lint Clean**: Removed duplicate `cloudflare/pnpm-workspace.yaml` so `types:check` uses the single root lockfile with zero Wrangler version drift, and resolved all 81 `oxlint` warnings down to `0 warnings, 0 errors`.
- **Clean Repo Hygiene**: Added `.tone/` to root `.gitignore`.
- **Verification**: Full checks passing (`check:worker`, 87/87 Worker tests, `check:frontend`, `check:audit`, `check:runtime`, `check:module-format`, `check:worker-contract`, `check:scripts`, `check:open-source`, `check:docs`, `check:deploy-experience`, `check:deploy-config`).

## Upgrade

No new D1 migration is required for v1.3.1. Keep your existing Worker, D1 database, and Worker Secrets, pull `main`, and redeploy normally.
