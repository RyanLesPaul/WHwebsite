# Walter Hughes Provisions

Static pre-launch website. Build with `npm run build`, then preview with `npm start` at http://127.0.0.1:4173.

Edit page templates in `tools/build.mjs`, business/content data in `data/site.mjs`, and styling in `styles.css`. The root `index.html` is generated. Only `dist/` is publishable output.

Checks: `npm run check`, `npm test`, `npm run test:browser` (installed Google Chrome required). See `WEBSITE_UPDATE_REPORT.md` for verification results, asset handoff, limitations and Cloudflare notes. No production deployment has been performed.

## Cloudflare Workers

The existing hosted site uses Workers, not Pages. `wrangler.jsonc` targets the existing Worker named `whwebsite`, runs the static build, and publishes only `dist/`. No server-side Worker script is needed.

For a Git-connected Workers build, use the repository root and deploy command `npx wrangler deploy`. Wrangler runs `npm run build` using the configuration above. Remove any old `--assets .` argument or other asset-directory override; only the generated `dist/` directory should be published. This configuration serves `/provisions`, `/our-story`, and the other generated page folders without requiring trailing slashes, and returns the custom 404 page for unknown URLs.

Commit and push these changes when you are ready for your existing deployment workflow to run. No deployment is performed merely by editing this configuration. The site remains marked noindex until a separate launch update.
