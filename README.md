# Likhandicraft

A Filipino custom 3D printing storefront built with Nuxt 3, TypeScript, and Tailwind CSS. The two-product storefront uses Nuxt for pricing and Laravel 12 for order storage and admin access.

## Local setup

Use Node 22.22+, Composer and PHP 8.2+ with PDO MySQL and MySQL 8. Create a likhandicraft database and dedicated account, then set the DB_* fields in backend/.env. For a fresh checkout, copy the root and backend .env.example files to .env in their respective directories. Generate a random 32-byte hex secret and set it as NUXT_ORDERS_SERVICE_KEY in the root and ORDERS_SERVICE_KEY in backend/.env. Set a separate random ADMIN_PASSWORD of at least 24 characters in backend/.env.

    npm ci
    cd backend
    composer install
    php artisan key:generate
    php artisan migrate
    php artisan serve --host=127.0.0.1 --port=8000

Start npm run dev from the repository root in a second terminal. After building Nuxt run node --test tests/orders.integration.mjs with PHP on PATH. This uses temporary credentials and an isolated SQLite test database (requires PDO SQLite). Run php vendor/bin/phpunit from backend for Laravel tests.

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

Use Node 24 with persistent storage for the local server. The checkout posts to `/api/orders`. The server verifies items and recalculates the estimate before saving an unpaid order. Open `/admin/` and register with the ADMIN_PASSWORD invite code from backend/.env, then sign in with your email and personal password to review customer details, change status and download one project per design. Each account has one active session lasting up to eight hours. Signing out or signing in again revokes the previous token. No payment or printer commands are sent. The static generate command cannot run these endpoints.

Laravel stores orders in the likhandicraft MySQL database. Back up the database. Existing JSON or Redis orders require a separate import. Nuxt validates designs and computes prices before sending orders over a private authenticated connection. Laravel validates totals, saves orders, checks admin credentials and handles status changes.

Deploy Laravel separately with persistent storage, APP_DEBUG=false and only backend/public exposed. Set NUXT_ORDERS_API to the Laravel origin using HTTPS across hosts. Configure the matching service keys and admin password on the respective servers. Run migrations, limit public request rates and restrict access to customer data. A Vercel Nuxt deployment still needs a separate Laravel host.

## Manufacturing exports

Open Batch and print settings inside the product editor, or use /studio/print/?product=calendar for the calendar workspace. Sign in at /admin/ and follow Studio for direct 3MF downloads. The server keeps the original board and export handlers in server/assets/print/exports.txt. The related template in studio.txt contains the local libraries, fonts, artwork and licenses. Its sandboxed preview sends project bytes to the storefront for a session check and download. Sessions use an eight-hour HTTP-only cookie scoped to /api/admin.

Print Studio keeps the supplied batch settings and print profiles, including keychain Arachne walls with ironing off. At 73% taper, try 10 mm lettering if a glyph exceeds the cap. The supplied calendar board downloads separately from the stand and rings. These tools are independent of the priced checkout. The two regular 3D customizers also support direct admin downloads using the order profiles below.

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

## Interactive previews and design links

In the clicker editor, Edit selects a key. Try locks camera rotation so you can tap the caps or activate the Press key button with the keyboard. Sound starts muted and uses a short locally synthesized Web Audio effect. Parts shows the housing, representative switches and caps separately. The motion and spacing in studio/interaction.ts are illustrations. They do not set switch travel, tolerances, order data or export geometry. Animation respects reduced motion preferences.

Share design copies a versioned URL fragment. Anyone with the link can read the active design, including custom lettering and quantity. It contains no checkout details, cart identifiers or hidden key slots. Links are snapshots with no server storage or revocation. The recipient can open the design in their current product draft or keep their own. Prices are recalculated from data/rates.ts when opened. Only regular order designs are shared. Batch plates stay separate.

## Studio checkout

From either editor, Continue opens `/studio/review/` with a live model and itemized pricing. Add a design to `/cart/` or go directly to `/checkout/` with the whole cart. Use Edit design to update an existing line. Returning to the studio creates a separate item.

All prices are examples. In `data/rates.ts`, the sample housing starts at ₱79 plus ₱10 per additional row. Each position adds ₱15 for the cap and ₱25 for the switch. Standard and express shipping add ₱100 or ₱180 once per cart. Design and filament extras, loop and lettering surcharges, and volume discounts default to zero. The pricing logic in `data/commerce.ts` uses only active keys and visible colors.

Nuxt state stores drafts separately from committed cart items. `studio/storage.ts` saves versioned designs and thumbnail images in local storage on this browser. If storage fills up, the app retries without thumbnails. When WebGL is unavailable, check the written configuration instead. The checkout form retains contact details in memory during navigation and clears them on refresh.

Download order summary creates a local JSON estimate including the contact fields, delivery selection, product settings, and every active key with its slot ID and position. Only Submit order for review sends the order and contact details to the server.
