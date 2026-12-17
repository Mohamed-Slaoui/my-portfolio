This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Admin Dashboard

The portfolio content (landing, about, projects, contact, socials) is managed from the dashboard at `/admin/manage/dashboard`.

- Login: `/admin/login` using the `ADMIN_PASSWORD` environment variable.
- Default content lives in `constants/data.tsx` and is used until data is saved.
- Data is stored in the Vercel **Global Config** store (`portfolio-store`, key `portfolio`) when `GLOBAL_CONFIG` is configured; otherwise it falls back to `.data/portfolio.json` locally.
- Uploaded images are stored in **Vercel Blob** (`portfolio-blob-store`) when `BLOB_READ_WRITE_TOKEN` is configured; otherwise they fall back to `public/uploads` locally.
- Writing to Global Config uses the Vercel REST API, so `VERCEL_API_TOKEN` (and `VERCEL_TEAM_ID` for teams) is required in production.

See `.env.example` for all required environment variables.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
