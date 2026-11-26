# Likhandicraft

A Filipino custom 3D printing storefront built with Nuxt 3, TypeScript, and Tailwind CSS. The catalog and inquiry links work on static hosting without database credentials.

## Local setup

Use Node.js 22.22 or newer.

```sh
npm ci
npm run dev
```

Copy `.env.example` to `.env` if you want to enable inquiries locally.

## Catalog and images

Edit `data/products.ts` to update product names, descriptions, categories, customization options, and inquiry types. Keep published slugs stable. The catalog, detail pages, and prerender route list use this file. Add `pricePhp` as a number only after a price is confirmed.

Place photos in `public/images` and update each product's `images` entries with descriptive alt text and pixel dimensions. The current product photos are sample crops from the supplied mockup. Replace the hero, all seven product images, and both service photos with final brand imagery. Update the hero and service image references in `pages/index.vue` if filenames change. Remove the sample-image notices once you have replaced the assets.

The default share image is `public/images/likhandicraft-og.jpg`. Update its details in `data/site.ts` when replacing it. Product pages use their first photo for sharing when it is at least 600 × 315 pixels. Static generation creates `sitemap.xml` and `robots.txt` using the production domain and catalog routes.

## Inquiry destination

Set `NUXT_PUBLIC_INQUIRY_DESTINATION` to the real customer inquiry channel. For an email address, use a `mailto:` link. The storefront supplies the subject and message. For a messaging service, use its HTTPS conversation link and place `{message}` in the provider's prefill parameter if it supports one, such as WhatsApp's `text` parameter. Plain HTTPS conversation links also work. Leave the value blank to show inquiries as unavailable.

The destination is public and is embedded during static generation. Regenerate the site after changing it. Check the selected channel with a real device before launch, including whether customers can attach their files there.

## Build and deploy

```sh
npm run typecheck
npm run build
npm run generate
npm run preview
```

Import the repository into Vercel and select Node.js 22 or newer. The included Vercel config generates the site and serves `.output/public`. Set the inquiry destination in the project's build environment, deploy, and attach `likhandicraft.com` as the production domain. Check the homepage and a directly opened product URL after deployment.

The launch catalog uses local data. Checkout, payments, accounts, admin tools, Supabase, and uploads are future work.
