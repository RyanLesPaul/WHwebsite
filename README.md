# Walter Hughes Provisions

Static pre-launch website. Build with `npm run build`, then preview with `npm start` at http://127.0.0.1:4173.

Edit page templates in `tools/build.mjs`, business/content data in `data/site.mjs`, and styling in `styles.css`. The root `index.html` is generated. Only `dist/` is publishable output.

Checks: `npm run check`, `npm test`, `npm run test:browser` (installed Google Chrome required). See `WEBSITE_UPDATE_REPORT.md` for verification results, asset handoff, limitations and Cloudflare notes. No production deployment has been performed.
