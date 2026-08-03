This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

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
# SurkhetTimes newsroom workflow

Public articles are fail-closed. A story appears on the website only after all of these are true:

- it is original reporting from Surkhet or Karnali and written primarily in Nepali;
- a named reporter profile with a public contact email is attached;
- a primary or highly reliable source URL is recorded;
- an editor verifies any photograph, caption and credit;
- the secure editorial dashboard approves the story.

Automated feeds and AI tools may create **Sanity drafts only**. They cannot make a story visible on the public site.

## Editorial dashboard

Set these server-only environment variables in local development and Vercel:

```text
SANITY_WRITE_TOKEN=...
ADMIN_REVIEW_TOKEN=use-a-long-random-editor-password
```

Open `/admin/review`, enter the approving editor's name and the review password, then resolve every listed readiness issue in Sanity before approving. Do not expose either token through a `NEXT_PUBLIC_` variable.
