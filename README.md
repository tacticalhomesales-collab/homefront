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

## Get the app

The unpublished HomeFront app uses the iOS bundle id and Android package `ai.thehomefront.app`. The site draws no download bar until these public env vars are set:

- `NEXT_PUBLIC_IOS_APP_STORE_ID`: the numeric App Store id. iPhone Safari then gets an Apple Smart App Banner. Other iPhone browsers get the slim bar.
- `NEXT_PUBLIC_ANDROID_PACKAGE`: `on`, or `ai.thehomefront.app`, uses that Play package. Any other value is used only when it is a package id.

Play: `https://play.google.com/store/apps/details?id=PKG&referrer=utm_source%3Dthehomefront.ai`. App Store: `https://apps.apple.com/app/idID`. A dismissal is remembered for 30 days. The bar is for phones and stays in the page flow so it does not cover Text or Call. No visit-log event is sent for the bar, because the events table does not allow that type.

Add `?hf_appbar=preview` on a phone-sized preview to show the bar with placeholder store links before the env vars exist.

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
