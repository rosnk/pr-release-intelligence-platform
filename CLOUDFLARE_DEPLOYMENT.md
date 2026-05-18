# Cloudflare Deployment

This project is configured for Cloudflare Pages with a Pages Function backend.

## What Changed

- The React frontend now calls `/api/dashboard` on the same origin.
- The backend dashboard endpoint is available as a Cloudflare Pages Function at `functions/api/dashboard.ts`.
- `wrangler.toml` points Cloudflare Pages to the Vite build output in `frontend/dist`.

## Local Test

From the repository root:

```bash
cd frontend
npm ci
npm run build
cd ..
npx wrangler pages dev frontend/dist
```

Open the local URL printed by Wrangler, usually:

```text
http://localhost:8788
```

The API should also respond at:

```text
http://localhost:8788/api/dashboard
```

## Deploy With Wrangler

From the repository root:

```bash
cd frontend
npm ci
npm run build
cd ..
npx wrangler login
npx wrangler pages deploy frontend/dist --project-name release-intelligence-platform
```

## Deploy With Cloudflare Dashboard And Git

1. Push this repository to GitHub or GitLab.
2. In Cloudflare, open **Workers & Pages**.
3. Select **Create application**.
4. Choose **Pages**. Do not choose **Workers** for this setup.
5. Connect the Git repository.
6. Use these build settings:
   - Framework preset: `None` or `Vite`
   - Build command: `cd frontend && npm ci && npm run build`
   - Build output directory: `frontend/dist`
   - Root directory: repository root
7. Deploy.

Cloudflare will automatically detect the `functions` directory and publish `/api/dashboard` as a serverless function.

## Troubleshooting

If the build log says `Missing entry-point to Worker script or to assets directory`, the project was created as a **Worker** or is running `wrangler deploy`. This repository is configured for **Cloudflare Pages**, so create a Pages project and leave the deploy command empty. Cloudflare Pages only needs the build command and output directory above.
