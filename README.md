# Likhandicraft

A Filipino custom 3D printing storefront built with Nuxt 3, TypeScript, and Tailwind CSS. The two-product storefront uses Nuxt server routes for order intake and admin access.

## Local setup

Use Node.js 22.22 or newer.

```sh
npm ci
npm run dev
```

Copy `.env.example` to `.env` on a new installation. Set NUXT_ADMIN_PASSWORD to a long random value (at least 24 characters). Keep this file and the order storage outside any public static hosting. Do not commit either.

## Catalog

The only active products are the name keychain and mechanical clicker. Both the homepage and studio use `data/studio.ts` and `components/StudioCatalog.vue`. The previous photos are archived under `assets/retired` and are not published.

## Inquiry destination

Set `NUXT_PUBLIC_INQUIRY_DESTINATION` to the real customer inquiry channel. For an email address, use a `mailto:` link. The storefront supplies the subject and message. For a messaging service, use its HTTPS conversation link and place `{message}` in the provider's prefill parameter if it supports one, such as WhatsApp's `text` parameter. Plain HTTPS conversation links also work. Leave it blank to hide the contact link.

The destination is public and is embedded during static generation. Regenerate the site after changing it. Check the selected channel with a real device before launch, including whether customers can attach their files there.

## Build and deploy

```sh
npm run typecheck
npm run build
npm start
```

Use Node 24 with persistent storage for the local server. The checkout posts to `/api/orders`. The server verifies items and recalculates the estimate before saving an unpaid order. Open `/admin/` and sign in with the server password to review customer details, change status and download one project per design. No payment or printer commands are sent. The static generate command cannot run these endpoints.

Local Node installations write order records under `.data/orders` with private permissions. Serve only through Nuxt. Back up records, restrict access to contact details, use HTTPS, and set a retention schedule. Before accepting public traffic configure rate limiting on the order endpoint.

On Vercel use the Nuxt framework preset and the server build. Set NUXT_ADMIN_PASSWORD, NUXT_ORDERS_REDIS_URL and NUXT_ORDERS_REDIS_TOKEN in the deployment environment. Supply the REST endpoint and write token of a private, persistent Upstash Redis database with eviction disabled. Use separate databases per environment. Missing credentials disable orders on Vercel. Rotating the admin password invalidates access on the next request.

## Manufacturing exports

The admin builds 3MF files on demand, using Manifold solids and the shared outlines and design settings. Each file is one unit. Set the quantity in Bambu Studio. Open it as a project and confirm the installed P2S 0.4 mm profile, PLA slots, flush volumes and sliced toolpaths before printing. The keychain uses 0.20 mm layers, three Arachne walls and top ironing on raised text only. Review thin strokes. Clicker shells, bridge spans, supports and cross-stem clearances are prototypes. Test their fit with your actual switches. Purchased switches are excluded. Never send the test slice directly to a printer.

# Name keychain preview

Open `/studio/name-keychain`. Run `node --test tests/keychain.test.mjs` to check the eight fonts, backing triangulation, size and keyring opening.

The picker and OpenType.js read the same Latin WOFF files from Fontsource. See `public/keychain-font-licenses.txt` for the SIL Open Font Licenses. Clipper joins overlapping strokes, expands the outline, connects separated pieces and rounds the joins. Three.js extrudes the backing and letters separately.

The adjustable target is 30–100 mm including the loop, defaulting to 68 mm. Short names can finish smaller due to the 26 mm height cap. The viewport shows the actual modeled dimensions. The optional hand is a 17 cm visual reference and stays out of order data and snapshots. The 16-character limit, 4.4 mm hole, 2.1 mm margin and 0.55 mm thin-stroke check are provisional. Validate nozzle settings, attachment fit and durability with test prints before accepting orders. The preview does not generate manufacturing files.

Both editors use the 14 filament colors in `data/filament.ts`. Screen colors, Clear translucency and Silver sheen are approximations. Older saved designs use replacement colors from the same file. Review previously saved items before ordering.

The sample price is ₱99 per tag plus ₱10 for a ball chain. Split ring and no hardware add nothing. Confirm pricing and available attachments during review.


## Mechanical clicker preview

Open `/studio/clicker`. The numbered grid and 3D picking share a single selected index. Layouts use row-major order and retain unused key settings until reset. Duplicate copies to the next slot, wrapping to the first. Spreading a word replaces the first slots only. Text supports one to three characters per key using the name keychain font library.

`data/clicker.ts` defines sample hardware dimensions in millimetres, the initial layout options and original two-color motif paths. The gallery and extrusions use the same paths. `studio/clicker.ts` builds the housing, floor, mounting seats, recessed caps and optional loop. Switches carry purchased metadata and the selection outline is preview-only. Neither belongs in a future print export.

The housing, mounts, loop, lettering and decorative inserts are visual prototypes. Check the actual switch dimensions, retention, travel, wall strength, and print tolerances before producing a physical model. Run `node --test tests/*.test.mjs` with Node 24 to check both products and the cart.

## Studio checkout

From either editor, Continue opens `/studio/review/` with a live model and itemized pricing. Add a design to `/cart/` or go directly to `/checkout/` with the whole cart. Use Edit design to update an existing line. Returning to the studio creates a separate item.

All prices are examples. In `data/rates.ts`, the sample housing starts at ₱79 plus ₱10 per additional row. Each position adds ₱15 for the cap and ₱25 for the switch. Standard and express shipping add ₱100 or ₱180 once per cart. Design and filament extras, loop and lettering surcharges, and volume discounts default to zero. The pricing logic in `data/commerce.ts` uses only active keys and visible colors.

Nuxt state stores drafts separately from committed cart items. `studio/storage.ts` saves versioned designs and thumbnail images in local storage on this browser. If storage fills up, the app retries without thumbnails. When WebGL is unavailable, check the written configuration instead. The checkout form retains contact details in memory during navigation and clears them on refresh.

Download order summary creates a local JSON estimate including the contact fields, delivery selection, product settings, and every active key with its slot ID and position. Only Submit order for review sends the order and contact details to the server.
