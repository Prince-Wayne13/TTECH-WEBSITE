# T-Tech Website Log (ttech log)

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

## 2026-12-01 UTC - sam claude
- Discussion: owner approved recommendations 4 to 8 plus one sign-in page. Asked for a Malawian, small question list, City Mall address and phone from the posters, SRS and design-changes files, mock backend only, and two patch files (docs, code).
- Code change: guided questions (15 types, max 6 questions, Not sure on each, shown to staff as Needs confirming); voice notes in Opus 24 kbps with in-box mic and limits (2 min note, 4 min and 4 notes a product, warnings at 15 s and 30 s); PayChangu payment panel and mock endpoints (Airtel Money, TNM Mpamba, card, cash); proof upload removed; staff Payments tab now cash to record and verified payments; one sign-in page; Back button on every page; Staff link in footer and Staff area item when signed in; WhatsApp links replaced with call links; proof Approve and Ask for a change on the order page; logo and City Mall address and phone.
- Docs: deliverables/SRS.md, deliverables/DESIGN-CHANGES.md, API_CONTRACT.md additions.
- Verified: npm run check, npm run build, and a headless Chromium run with a fake microphone (sign-in, questions, voice, payment pass and fail, cash, staff sign-in, Back, Staff links): all pass, no console errors. Phone width: no overflow on the changed pages.
- Not done: real backend; PayChangu fees, settlement, documents and refunds not confirmed.

## 2026-12-01 13:45 (Africa/Blantyre) - sam claude
- Discussion: owner reported "Start another request" was broken and a new proposal could not be made.
- Root cause (old bug): the draft store merges updates and clearDraft did not clear sentAt, so after sending a request the page kept showing "Request sent" and the form never came back.
- Code change: src/app/store.ts clearDraft now also clears sentAt and savedToDrafts.
- Verified: npm run check passes; headless Chromium run: sent screen, Start another request, product picker and product dialog all work, no console errors.

## 2026-12-01 14:15 (Africa/Blantyre) - sam claude
- Discussion: owner said the earlier patches do not fit their current vault, so the SRS and log are kept as they are. Gave the T-Tech icon (the small one) to use on the website and asked for a checkpoint: pages left, what is missing from the main flow, open questions.
- Code change: icon cropped and saved as public/images/logo-mark.webp; favicon.png and icon-256.png added; index.html links them; Logo component shows icon plus "T-Tech" name (header, sign-in, staff shell). Old wide logo.webp removed.
- Checked in headless Chromium (no console errors): built pages = Home, Get a quote, One quote, One order, My quotes, My orders, How to order, Sign-in, Staff dashboard, Staff quote workbench, Staff inbox. Still placeholders = Products, Portfolio, About us, Services, FAQs, Contact us, Artwork guidelines, Policies, Forgot password, Account.

## 2026-12-01 14:50 (Africa/Blantyre) - sam claude
- Discussion: owner decisions. PayChangu replaces payment proof (only cash is staff-recorded). Do not promise times. Hours: Monday to Friday 08:00 to 17:00, Saturday and Sunday closed. Products page should not sit in the nav because Home already shows products. Page changes must land at the top. Look is liked but can feel overwhelming; Galf to add what he usually asks customers. Staff Orders and Settings pages are not needed (the Dashboard already lists jobs).
- Code change: Products removed from top and phone nav (footer entry renamed "What we print", points to Get a quote); hours set in config; "within 15 minutes" and "usually one working day" wording removed; product turnaround no longer shown on cards; scroll jumps to the top instantly on every page change and on every quote step.
- Docs: galf-question-sheet generated from the live product data.
- Verified: npm run check passes; scroll position 0 after a page change from the bottom of Home. Quote-step scroll is in the code but was not clicked through in a browser.

## 2026-12-01 15:10 (Africa/Blantyre) - sam claude
- Discussion: owner corrected the plan. The backend does NOT start now or soon: it is designed later, after Galf's answers and once most of the UI is approved. UI work continues with mock data. Home was too long: keep three sections only (hero, the three action cards, the product carousel), same look with a little more depth and a blurred shadow at section ends. New feature idea: "design it yourself" for T-shirts only, simple first (sample shirts, tap an area, add a picture, colour wheel), expandable later.
- Code change: Home shows hero, the three cards and the product carousel. Flyer grid, past-work grid, gallery and contact shortcuts are no longer on Home (components kept in blocks.tsx). Added resting card shadows and a soft blurred shadow at the end of each section (src/styles/index.css).
- Verified: npm run check passes; Home height about 2,570 px (was about 6,500), no console errors, no horizontal overflow at 390 px.
- Noted, not changed: the Stickers card in the carousel still has no photo.

## 2026-12-01 15:25 (Africa/Blantyre) - sam claude
- Discussion: owner cannot get blank T-shirt photos from Pinterest. Gave a master prompt plus three style lines (round-neck, polo, V-neck) for blank white shirts, front and back, same framing, plain background, plus a check list and file names. T-shirt designer not started; waiting for the shirt images and the go-ahead.
- Code change: none.

## 2026-12-02 06:40 (Africa/Blantyre) - sam claude
- Discussion: owner said the voice recorder must use the VoicePill from the Obsidian vault (Wayne/02 Projects/01 Software, UI library, Components, VoicePill) and asked for: one patch from patch 4 onwards, this log renamed ttech log with the decisions and Galf's questions, and one patch for the vault about the voice pill. Vault rule found in "T-Tech website.md": voice recordings sit to the right and expand left, no scroll bar.
- Code change: vault VoicePill (react-bits) ported to src/components/VoicePill.tsx with its CSS copied unchanged to src/styles/voice-pill.css. Changes from the original: TypeScript types, the site's own icons instead of Hugeicons, and a stopSignal prop so the page can close the pill when a note reaches its time limit. VoiceField now puts the pill inside the text box, bottom right, opening to the left with time and live wave; slide left or press Esc to cancel; tap again to stop and save. The earlier full-width recording bar and big round mic from the first build are gone. Limits are unchanged (2 minutes a note; 4 notes and 4 minutes a product; warnings in the last 15 seconds of a note and at 30 seconds left in total; Opus 24 kbps).
- Verified: npm run check passes; headless Chromium with a fake microphone: tap opens the pill to the left with wave and clock, the mic stays in place at the right, tap again saves one note, Esc cancels without saving, no console errors. Not tested on a real phone or with a real microphone.
- Docs added: deliverables/DECISIONS.md and deliverables/GALF-QUESTIONS.md. This file replaces project_log.md (kept in the repo, no longer updated).
- Open: Galf's edits to the questions; blank shirt images for the T-shirt designer and the go-ahead; whether Portfolio stays a page; PayChangu fees, settlement time, documents and refund cover (needed when the backend is designed); real-device test of the voice pill.
