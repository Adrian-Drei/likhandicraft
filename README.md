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

The catalog uses local data. Studio checkout prepares estimates locally. Live ordering, payments, accounts, admin tools, Supabase, and uploads are future work.
# Name keychain preview

Open `/studio/name-keychain`. Run `node --test tests/keychain.test.mjs` to check the eight fonts, backing triangulation, size and keyring opening.

The picker and OpenType.js read the same Latin WOFF files from Fontsource. See `public/keychain-font-licenses.txt` for the SIL Open Font Licenses. Clipper joins overlapping strokes, expands the outline, connects separated pieces and rounds the joins. Three.js extrudes the backing and letters separately.

The target length is 68 mm, with a 26 mm height cap for short names. The 16-character limit, 4.4 mm hole, 2.1 mm margin and 0.55 mm thin-stroke check are provisional. Validate nozzle settings, attachment fit and durability with test prints before accepting orders. The preview does not generate manufacturing files.

The sample price is ₱99 per tag plus ₱10 for a ball chain. Split ring and no hardware add nothing. Confirm pricing and available attachments before enabling checkout.


## Mechanical clicker preview

Open `/studio/clicker`. The numbered grid and 3D picking share a single selected index. Layouts use row-major order and retain unused key settings until reset. Duplicate copies to the next slot, wrapping to the first. Spreading a word replaces the first slots only. Text supports one to three characters per key using the name keychain font library.

`data/clicker.ts` defines sample hardware dimensions in millimetres, the initial layout options and original two-color motif paths. The gallery and extrusions use the same paths. `studio/clicker.ts` builds the housing, floor, mounting seats, recessed caps and optional loop. Switches carry purchased metadata and the selection outline is preview-only. Neither belongs in a future print export.

The housing, mounts, loop, lettering and decorative inserts are visual prototypes. Check the actual switch dimensions, retention, travel, wall strength, and print tolerances before producing a physical model. Run `node --test tests/*.test.mjs` with Node 24 to check both products and the cart.

## Studio checkout

From either editor, Continue opens `/studio/review/` with a live model and itemized pricing. Add a design to `/cart/` or go directly to `/checkout/` with the whole cart. Use Edit design to update an existing line. Returning to the studio creates a separate item.

All prices are examples. In `data/rates.ts`, the sample housing starts at ₱79 plus ₱10 per additional row. Each position adds ₱15 for the cap and ₱25 for the switch. Standard and express shipping add ₱100 or ₱180 once per cart. Design and filament extras, loop and lettering surcharges, and volume discounts default to zero. The pricing logic in `data/commerce.ts` uses only active keys and visible colors.

Nuxt state stores drafts separately from committed cart items. `studio/storage.ts` saves versioned designs and thumbnail images in local storage on this browser. If storage fills up, the app retries without thumbnails. When WebGL is unavailable, check the written configuration instead. The checkout form retains contact details in memory during navigation and clears them on refresh.

Download order summary creates a local JSON estimate including the contact fields, delivery selection, product settings, and every active key with its slot ID and position. No customer data is submitted. Before taking real orders, connect an order service, validate availability and geometry, recalculate all totals on the server, and integrate shipping and payment providers.
