# Jay Dwarkadhish Platters & Decor

Showcase website for a handmade platters, chhab and hampers business in Una, Gujarat.
Next.js (App Router) · TypeScript · Tailwind CSS v4 · bun. Languages: English (default, `/`), Hindi (`/hi`), Gujarati (`/gu`).

```bash
bun install
bun run dev        # http://localhost:3000
bun run validate   # check all content + images without building
bun run build      # production build (also validates content)
bun run images     # optimise raw photos -> public/images
```

## Where things live

```
content/
  site.json            business name, phone, address, hours, social links, map
  categories.json      the categories (name, intro, SEO text in en/hi/gu)
  products/<slug>.json one file per category: the products shown in it
messages/              UI text (buttons, nav, labels): en.json hi.json gu.json
public/images/<cat>/   optimised photos (<cat> = the category slug)
public/brand/          logo.svg, og.png  (placeholders, see TODO)
raw-images/<cat>/      your original downloads (git-ignored)
src/lib/content.ts     the ONLY file that reads content/*.json
src/components/        ui/ (generic), sections/ (page blocks), layout/
```

Components never read JSON directly. To move to a CMS or Supabase later, rewrite `src/lib/content.ts` only.

## Adding a product

1. Put the photo in `raw-images/<category>/`, named descriptively, e.g. `engagement-ring-plate-with-lights.jpg` (the filename becomes part of the URL and helps Google Images).
2. `bun run images` -> creates `public/images/<category>/engagement-ring-plate-with-lights.webp`.
3. Add an entry to `content/products/<category>.json`:

```json
{
  "slug": "maroon-lotus-shreefal-set",
  "name": { "en": "Maroon lotus shreefal set", "hi": "मैरून कमल श्रीफल सेट", "gu": "મરૂન કમળ શ્રીફળ સેટ" },
  "images": [
    { "src": "maroon-lotus-shreefal-set-with-tray.webp",
      "alt": { "en": "Maroon lotus shreefal set on a tray" } },
    { "src": "maroon-lotus-shreefal-set-without-tray.webp",
      "alt": { "en": "Maroon lotus shreefal set without a tray" } }
  ],
  "prices": [
    { "amount": 450, "note": { "en": "with tray",    "hi": "ट्रे के साथ",   "gu": "ટ્રે સાથે" } },
    { "amount": 400, "note": { "en": "without tray", "hi": "बिना ट्रे के", "gu": "ટ્રે વગર" } }
  ],
  "featured": true
}
```

4. `bun run validate`. It reports typos, unknown language keys, missing images and missing translations.

Notes:
- `hi`/`gu` are optional (English is shown if missing).
- **Photos:** the first image is the card photo; the viewer steps through all of a product's photos. Cards show each photo at its real proportions (masonry), so wide and tall photos both work.
- **Prices:** `prices` is a list, so one product can have variants. Prices appear only while `"showPrices": true` in `content/site.json`; set it to `false` to hide every price site-wide (they stay in the data). Prices are in rupees.
- `"featured": true` puts a product on the home page (the home page mixes categories). `"published": false` hides a product without deleting it.
- The current content comes from her three catalogue PDFs (Peacock Tray, Shreefal & Sakar na Pada, Dry Fruits & Hampers).

## Hidden product to review

`chocolate-bouquet` (in `content/products/dry-fruits-hampers.json`) is set to `"published": false` because every photo of it shows a customer's face. Once your friend confirms she has that person's permission, change it to `true`, or swap in a photo of the bouquet alone.

## Adding a category

Add it to `content/categories.json` (copy an existing one), create `content/products/<slug>.json` (can be `[]`), and add a cover image. It appears in the nav, footer, home page, sitemap and gets its own SEO page automatically.

## TODO before launch

- [ ] **Logo**: replace `public/brand/logo.svg` with her real logo (a stand-in is there now). Ideally also provide a square PNG for Google; Google does not accept SVG logos in structured data.
- [ ] **OG image**: replace `public/brand/og.png` (1200x630) with a nice photo/brand card. This is the preview shown when the link is shared on WhatsApp.
- [ ] **Real photos** (see above), with her permission.
- [ ] **Domain**: edit `url` in `content/site.json` (placeholder `https://dwarkadhish.tekbiz.dev`), or set `NEXT_PUBLIC_SITE_URL` in the host's environment variables.
- [ ] **Address**: confirm street and PIN code (`362560` was inferred for Una, Gujarat; verify it).
- [ ] **Opening hours**: fill `hours` in `site.json` (empty = nothing shown or published).
- [ ] **Second number** (7777905300): not shown anywhere. Decide whether to add it.
- [ ] **Map embed**: optionally add `map.embedUrl` (Google Maps -> Share -> Embed a map) to show a map on /contact.
- [ ] **Translations**: all Hindi/Gujarati text is a first draft. Review with your Gujarati friend, especially the glossary below.
- [ ] Favicon: replace `src/app/favicon.ico`.
- [ ] After deploying: add the site to Google Search Console, submit `/sitemap.xml`, and link the site from her Google Business Profile.

## Translation glossary (please confirm spellings)

| English | Hindi | Gujarati |
|---|---|---|
| Chhab | छाब | છાબ |
| Jamai chhab | जमाई छाब | જમાઈ છાબ |
| Mameru | मामेरा | મામેરું |
| Kunku pagla | कुमकुम पगले | કુંકુ પગલાં |
| Haldi | हल्दी | હળદર |
| Mehendi | मेहंदी | મહેંદી |
| Una | ऊना | ઊના |
| Platter | प्लैटर | પ્લેટર |
| Hamper | हैम्पर | હેમ્પર |

Hindi terms for local ceremonies vary by region; Gujarati speakers also search in Latin letters ("chhab", "chaab"), so both spellings are worth using in descriptions.

## How languages and SEO work

- `src/proxy.ts` rewrites `/about` to the English page; `/hi/...` and `/gu/...` are real URLs; `/en/...` redirects to the unprefixed URL. There is no automatic redirect by browser language, so search engines can crawl every version.
- Every page has its own title/description per language, canonical URL, `hreflang` alternates, Open Graph tags, and `LocalBusiness` / `BreadcrumbList` structured data. `/sitemap.xml` and `/robots.txt` are generated.
- UI strings live in `messages/*.json` (all three files must have identical keys; TypeScript enforces this).

## Deploy (Vercel)

Import the repo on Vercel (it detects Next.js and bun), add the `tekbiz.dev` subdomain under Domains, set `NEXT_PUBLIC_SITE_URL` to the final URL. Later phases (orders, admin, payments) will be added as a separate `src/features/orders/` module plus a database, without changing the portfolio code.
