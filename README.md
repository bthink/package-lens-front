# package-lens — web frontend

Showcase frontend for the [package-lens](https://github.com/bthink/package-lens) npm library.

**Live demo → [package-lens.vercel.app](https://package-lens.vercel.app)**

## What it does

Drop a `package.json` (file upload or URL) and get:

- Health score 0-100
- Outdated packages, CVE vulnerabilities, duplicate deps, missing scripts
- Bundle size impact
- Recommended actions grouped by priority
- One-click **"Copy as agent prompt"** — paste directly into Claude, Cursor, or any coding agent

## Stack

- Next.js 15 (App Router)
- Tailwind CSS v4
- TypeScript strict
- Deployed on Vercel

## Run locally

```bash
npm install
npm run dev
```

## Related

- [package-lens](https://github.com/bthink/package-lens) — the underlying npm library (MCP server + CLI)
- [npmjs.com/package/package-lens](https://www.npmjs.com/package/package-lens)

## License

MIT
