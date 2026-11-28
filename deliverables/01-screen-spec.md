# T-Tech Print Shop: Screen Spec (Deliverable 1)

Sources: SRS v3.2, Design notes 00 to 02 + Design decisions, `_Shared/UI library` (Components, Styles, Tokens). Samples and earlier previews were not opened.
Precedence: SRS decides what the site does; the build prompt decides how it looks. Where the drawings repeat with different flows, the version where **Revive leads to "Checking"** is used.
Marks: **REQUIRED** = in the prompt/SRS. **PROPOSED** = added by design, not required by the documents.
All business facts (phone, bank, hours, prices, turnaround, product options) are labelled placeholders in `src/data/config.ts` and `src/data/stub.ts`.

---

## 0. Shared frame (all four pages)

| Part | Spec |
|---|---|
| Top bar | Pill nav: Home, Products, Get a quote, My quotes, My orders. Quiet light bar, 2px active indicator. Right side: WhatsApp (REQUIRED), Sign in / account. Phone: bottom bar with the same five items; voice pill sits above it. |
| Page | #EBEBEB, 12 columns, 1200px max, 24px gutters, 8px spacing. |
| Footer | Black. Oversized wordmark. NAVIGATION and INFO branch menus, contacts, WhatsApp, font switcher, CMYK registration strip (small, decorative). No newsletter. |
| Help | "Talk to staff" (quote form) and "Something is wrong or needs changing" (quote, order) always visible. WhatsApp link on every page and in the footer. |
| Voice pill | Fixed bottom-right, only where a voice field exists, names the field. |
| Never lose work | Quote form autosaves to this device (answers in localStorage, files and recordings in IndexedDB). Closing a pop-up, Back and refresh keep everything. "Save and finish later" also creates the Draft in My quotes. |
| Other routes | Products, About, Services, Portfolio, FAQs, Contact, How to Order, Artwork Guidelines, Policies, My account, My quotes, My orders show a simple placeholder. My quotes and My orders list sample items so every quote tag and order status can be opened (PROPOSED). |

State matrix (every page): **loading** (skeleton from layout config), **empty**, **error** (what happened + how to fix), **success**, **signed-out** (where relevant). A design-review panel (PROPOSED, bottom-left, not part of the product) switches them.

---

## 1. Home (`#/`)

| Block | Content | States |
|---|---|---|
| Hero | Eyebrow, display headline, one line of text, large **Get a Quote** and **WhatsApp Us**. Crop marks and a registration mark on the frame. Size shapes drawn to scale (banner, ID card, sticker) as decoration. | signed-out: Get a Quote opens Register/Sign in. Signed-in: goes to the quote form. |
| Three cards (overlap hero by 24px) | Get a Quote, My orders, How to Order. Equal columns, flat Cutout card style, notch label. Stack on phone. | My orders signed-out: asks to sign in. |
| Carousel | The five launch products, 4:5 cards, each with **Request a Quote** and no price. 2.5 / 2.2 / 1.15 visible. Snap, arrows on the grid, progress dots, 24px grid background with soft highlight. | loading skeleton, error + retry, empty |
| Portfolio grid | Past work. Filter by product type, sort (newest, oldest, A to Z), search. 3-4 / 2 / 1 columns. Click opens the past-work viewer. | loading, empty ("Nothing matches"), error, hover, selected |
| Contact shortcuts | Phone, WhatsApp, email, map, opening hours (all placeholders). | none |
| Footer | As shared frame. | |

Home pop-ups: see map.

---

## 2. Get a quote (`#/get-a-quote`)

Headline **GET A QUOTE**. Left: branch-menu step rail (01 Pick a product, 02 Details, 03 Your design, 04 Review) plus an "In this request" branch listing each product added. Right: the step.

| Step | What the customer does | Rules shown |
|---|---|---|
| 1 Pick a product | Five product tiles. Choosing one opens the **past-work slideshow** pop-up (page blurred): tick designs, **Done** or **Skip**. | No prices. "Request a Quote" only. |
| 2 Details | Guided questions from config for that product (main colour, side colour, size, quantity, material, finishing). Colour and material use swatches; size uses to-scale shapes. | Options are placeholders, flagged on screen. |
| 3 Your design | **Artwork rules and limits first** (PDF, JPG, PNG, ZIP, 10 MB each), then upload with progress. Description (type or voice). Questions (type or voice). Buttons: **Add another product**, **Continue to review**. | Upload fails: WhatsApp or bring the file to the shop. |
| 4 Review | Every product with Edit and Remove. Deadline. Collection or delivery. Special instructions. Name, phone, email from the account (read only). Delivery asks address, recipient, phone, notes, and says delivery is only for items staff install. **Send request.** | After sending: "Waiting for quote" and "an email confirmation follows". |

Always on screen: **Save and finish later**, **Talk to staff**, Back/Next. One product or many: the rail and review list grow, layout does not change.

States: loading (skeleton), error (config did not load, retry + Talk to staff), empty (review with no products), success (sent), signed-out (sign-in gate; chosen product kept).

---

## 3. One quote (`#/quote/:id`)

Headline **YOUR QUOTE**. Rail: Read, Agree, Pay 50%, Send. Left column (flow) and a sticky right column (summary), as in the Linoge checkout.

Left: collection or delivery as requested; terms (SRS section 11) with tick box and "agreeing as {name}"; payment radio rows (cash, bank transfer, mobile money) with hairline dividers; instructions for the chosen method; proof picture upload; full-width near-black **OK** whose label says what happens next.
Right: line items (picture, product, size, material, finishing, quantity, price), staff answers, turnaround, transport cost (only if any), total, 50% deposit, balance, expiry.

| Tag | What the page shows | Action |
|---|---|---|
| Draft | "This request is not sent." Summary of what was saved. | Continue request |
| Waiting for quote | "Staff are writing your quote." Request summary, no prices. | Message the shop, Talk by WhatsApp |
| Sent | Full page. | Agree, pay, OK |
| Accepted | Acceptance date, time, name. Payment being checked, then "View order" once staff approve. If staff reject the proof: say so and reopen upload. | View order |
| Expired | Quote read-only, expired date. | **Revive** (confirm pop-up) |
| Checking | "Staff are checking the price. This quote cannot be accepted yet. You get 14 new days, or an updated quote." | none (cannot accept) |

OK rules: terms ticked, and for bank or mobile money a proof picture present. Cash: no picture, "pay at the shop, staff approve". After OK: **Payment being checked**. An order exists only after staff approve.

States: loading, error, empty (quote not found), success (payment being checked / accepted), signed-out.

---

## 4. One order (`#/order/:id`)

Headline **YOUR ORDER**. Order number, **View the quote**, estimated finish date.

- **Progress:** Quote sent, Awaiting payment, Artwork review, In production, Ready, Completed. **Cancelled** replaces the bar as a separate end state. No customer cancel button.
- **Ready** reads "Finished and waiting for you". **Completed** reads "You have it", with date. Different icon, wording and tag.
- **Payment:** unpaid, partly paid, paid, refunded, payment being checked. Total, paid, balance. **Pay the other 50%** (same methods and proof rules). Always visible: "You can only collect when the order is paid in full."
- **Production gate:** two checks, artwork approved and deposit approved.
- **Files:** upload and view artwork with staff marks (approved, needs correction, rejected). Proof: staff-attached WhatsApp approval copy, **no approve button**.
- **Collection:** address, hours, what to bring. **Delivery:** address, recipient, phone, notes, and a failed-delivery state.
- **Staff replies** under the order. **Something is wrong or needs changing.**

States: loading, error, empty (order not found), success, signed-out, plus every status and payment value.

---

## 5. Pop-up map

One pop-up at a time. Help opened inside a pop-up **swaps its content** and shows **Back**. Focus trap, Esc, focus return. Full-width sheet on phone.

| # | Pop-up | Opens from | Variant | Actions | States | Status |
|---|---|---|---|---|---|---|
| M1 | Past-work slideshow | Pick a product (Quote step 1) | form | Prev/next, tick "I like this", Done, Skip, Talk to staff (swap) | loading image, no past work for this product, error | REQUIRED |
| M2 | Talk to staff | Every quote step, slideshow, review | form | WhatsApp (product filled in), Please call me (phone prefilled), Back | sending, sent, error | REQUIRED |
| M3 | Message the shop | Quote and Order buttons | form | Pick a card (6), write or voice note, add picture, Send, Back to cards | recording states, sending, sent, error | REQUIRED |
| M4 | Past-work viewer | Home grid | form | Prev/next, close, Get a quote for this product | no image | PROPOSED |
| M5 | Register / Sign in | Home Get a Quote, product Request a Quote, any signed-out gate | form | Register, Sign in, switch tab. Returns to the chosen product | submitting, error, "check your email" | PROPOSED |
| M6 | Artwork rules | Quote step 3, Order files | confirm | Read rules, Close | none | PROPOSED |
| M7 | Remove product | Quote review | destructive | Remove (red, only here), Cancel | none | PROPOSED |
| M8 | Request sent | After Send request | confirm | View My quotes, Close | none | PROPOSED |
| M9 | Full terms | Quote Agree | confirm | Close | none | PROPOSED |
| M10 | Proof preview | Quote Pay, Order Pay | confirm | Replace picture, Close | none | PROPOSED |
| M11 | Revive confirm | Expired quote | confirm | Revive, Cancel. Says staff check the price first | sending, error | PROPOSED |
| M12 | Pay balance | Order payment | form | Method, instructions, proof, Send for checking | sending, error | PROPOSED |
| M13 | Upload artwork | Order files | form | Rules, file, progress, Send | uploading, failed (WhatsApp / bring to shop) | PROPOSED |
| M14 | File preview | Order files, proof copy | confirm | Close | none | PROPOSED |
| M15 | Collection details | Order collection card | confirm | Close, Open map | none | PROPOSED |

---

## 6. Open questions

1. **Carousel numbers conflict.** "Card 4 columns (about 384px)" and "2.5 visible" give different widths (2.5 visible in 1200px is about 465px). Built from the visible-count variables, capped by the 60% viewport-height row limit. Which one wins?
2. **Accent colour.** Prompt says about #0F6CBD, one accent per screen. Used only for links, focus and the active tick. Is the near-black plus one blue right for the T-Tech brand once the logo and brand colours arrive (SRS: one week after approval)?
3. **Page 4 headline.** Not given. "YOUR ORDER" used.
4. **Photos.** None exist yet (due one month after approval). Photo slots show labelled placeholders with crop marks; the layout works with missing images.
5. **Quote step names.** Rail uses Read, Agree, Pay 50%, Send as given. The SRS says the customer ticks, pays, then presses OK, so "Send" means pressing OK. Confirm the word.
6. **Guided questions and product options** are drafts (SRS section 16). Placeholders only.
7. **Voice limits** (length, file size) and whether staff can reply with a voice note: placeholders (2 min, 5 MB).
8. **Cancellation rule** is undecided, so the terms line shows "to be confirmed by T-Tech" and the order has no cancel button.
9. **Message reply time** (who answers, how fast): shown as "by email and WhatsApp" with no time promise.
10. **Fonts.** Four pairings from the tokens note cannot be loaded here (Butler, Charter, Noah, Georgia). See the token sheet.
11. **Sign-in on Home.** Register is required before a quote request (SRS 6.2, 16). Sign-in pop-up is PROPOSED; the Register and sign in page itself is not one of the four.
