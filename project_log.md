# T-Tech Website Project Log

## 2026-11-28 19:48:23 UTC - sekinna claude
- Discussion: asset review for website use (30 product photos, 13 flyers/posters).
- Repo clone of Prince-Wayne13/TTECH-WEBSITE failed (authentication required; likely private). Assets reviewed from uploaded zip instead.
- Code changes: none.

## 2026-11-28 19:59:53 UTC - sekinna claude
- Discussion: agreed asset plan; built web-ready image package.
- Change: converted selected photos and flyers to WebP (400/800/1600 widths), cropped 9 product clusters and 2 logos from flyers, removed duplicates.
- Added: website-assets/GUIDE.md (placement guide), ttech-website-assets.zip.
- Code changes: none (repo not accessible).

## 2026-11-28 20:01:18 UTC - sekinna claude
- Discussion: user asked whether images were enhanced and whether quality is guaranteed.
- Clarified: only resize, crop and WebP conversion were done. No enhancement, no generative AI. No quality guarantee given for phone-photo sources.
- Code changes: none.

## 2026-11-28 20:07:06 UTC - sekinna claude
- Change: ran enhancement pass (white balance, denoise, contrast, sharpen) on 22 product photos and 3 hero images. First pass caused colour casts; re-ran with gentler settings and verified visually.
- Added: _review/ before-after sheets; quality rating and reshoot checklist in GUIDE.md. Rebuilt ttech-website-assets.zip.
- Code changes: none.

## 2026-11-28 20:23:13 UTC - sekinna claude
- Discussion: user asked to add 4 products and 4 flyers to the website.
- Repo still inaccessible (git clone requires authentication), so site files could not be edited.
- Change: created featured-section.html (4 products: gift bags, gift set, lanyards, flasks; 4 flyers: services overview, PVC cards, large format, 2027 calendars). Standalone, responsive, lazy-loaded, uses website-assets paths. Not yet tested inside the real site.

## 2026-11-28 20:29:04 UTC - sekinna claude
- Repo cloned successfully on retry (Prince-Wayne13/TTECH-WEBSITE, branch main only; stack: React 19, Vite, Tailwind).
- Code change: added optional image/imageAlt to Product type (contract.ts); img() helper (config.ts); product photos for banners, large, idcards, tshirts (products.ts); ProductCarousel now passes src (blocks.tsx).
- Code change: new PromoGrid component + data/promos.ts (4 flyers: PVC cards, large format, corporate branding, 2027 calendars) inserted on Home between carousel and portfolio (Home.tsx). Each opens the quote flow with the product pre-selected.
- Added 8 images under public/images/products and public/images/promos.
- Verified: npm run check passes, npm run build passes. Not visually tested in a browser (none available here). Committed locally only; push not possible (no credentials).

## 2026-11-28 20:30:13 UTC - sekinna claude
- Discussion: user could not run the project. Cause: zip intentionally excludes node_modules (needs npm install). Source files confirmed complete.
- Added: ttech-website-built.zip (production build from dist/) for hosting or serving with any static server.
- Code changes: none.

## 2026-11-29 08:20:46 UTC - sekinna claude
- Discussion: user approved selection, asked for wiser recrops, product extraction onto clean backgrounds, orientation changes.
- Change: rembg (u2net) background removal on 12 photos; 6 kept (gift-bags, lanyards, flasks-trophy, quotation-books, ashleys-set, gold-keyring-box), 6 rejected after visual check (mug, caps, physics-book, phone-case, thank-you-boxes, book-stack).
- Added: 54 studio composites (3 styles x 3 formats), 6 transparent cutouts, 9 clean backgrounds, 16 recrops, GUIDE-v2.md, review sheets -> ttech-assets-v2.zip.
- Website repo not changed in this step (images not yet swapped into the site).

## 2026-11-29 08:38:47 UTC - sekinna claude
- Discussion: Vercel build failed ("vite: Permission denied"). Reproduced locally on a fresh clone of commit 3ba41db.
- Root cause (not website code): commit "pictures" added the whole node_modules folder (4,698 files, no execute permission, no .gitignore) to git. Vercel restores it and cannot run node_modules/.bin/vite.
- Fix: add .gitignore; untrack node_modules with: git rm -r --cached node_modules.
- Code change: hero cards and hero collage now use real photos; product carousel ID cards uses white studio lanyards; promo grid expanded 4 -> 8 flyers (data/promos.ts); portfolio rewritten with 14 real photo entries + 3 sticker placeholders (data/stub.ts); new GalleryGrid section with 12 photos (data/gallery.ts, blocks.tsx, Home.tsx); 41 images in public/images (2.8 MB, lazy loaded).
- Verified: npm run check and npm run build pass; patch verified to apply cleanly with git am on a fresh clone after untracking node_modules. Not visually tested in a browser.
- Note: portfolio items showing client names/logos are flagged privacyChecked: false in stub.ts.

## 2026-11-29 20:19:11 UTC - sekinna claude
- Discussion: user approved 4 pages (Admin dashboard, Admin quote workbench, Admin inbox, My quotes and My orders) and added How to Order with stage-by-stage guidance. Read SRS v3.2, page map, customer screens and design decisions from Obsidian-Vault first.
- Code change: new pages How to Order (src/pages/HowToOrder.tsx), My quotes and My orders (src/pages/MyJobs.tsx), admin Dashboard, Quote workbench, Inbox with tabs Payments, Messages, Revive requests, Artwork (src/pages/admin/*). Routes #/how-to-order, #/my-quotes, #/my-orders, #/admin, #/admin/quote/:id, #/admin/inbox?tab=.
- Code change: shared stage guide data (src/data/journey.ts) and progress components (src/components/journey.tsx); sample staff data (src/data/admin.ts); admin types in contract.ts; stub API calls; session now has a staff name; 3 more sample quotes and 3 more sample orders.
- Docs: deliverables/API_CONTRACT.md extended with list and staff endpoints.
- Verified: npm run check and npm run build pass. Ran every route and key actions in a simulated browser (jsdom): lists, gates, send quote, approve payment, proof gate, reply, step guide. Not looked at in a real browser; visual polish and mobile layout still to check by eye.
