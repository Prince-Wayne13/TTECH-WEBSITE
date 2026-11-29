# T-Tech API contract (DRAFT, none existed in _Shared)

Types live in `src/data/contract.ts`. Stub implementation in `src/data/api.ts` (delays, plus forced loading, empty, error from the review panel). Money is whole MWK. Times are ISO 8601. All calls need a signed-in customer except `GET /products` and `GET /portfolio`.

| Call | Returns | Notes |
|---|---|---|
| `GET /products` | `Product[]` | Options, guided questions, turnaround: placeholders until the business confirms |
| `GET /portfolio` | `PortfolioItem[]` | `privacyChecked` must be true before a photo is shown |
| `POST /auth/register`, `/auth/signin` | session | Email confirmation link on register |
| `PUT /drafts/:id` | `{ok}` | Save and finish later; shows as tag Draft |
| `POST /quote-requests` | `{ref}` | Send request; tag becomes Waiting for quote; email confirmation sent |
| `POST /uploads` | `FileRec` | PDF, JPG, PNG, ZIP, 10 MB; progress; voice notes up to a placeholder limit |
| `GET /quotes/:id` | `Quote` | Tags: Draft, Waiting for quote, Sent, Accepted, Expired, Checking |
| `POST /quotes/:id/accept` | `{acceptance}` | Needs terms ticked; saves date, time, name; method and proof picture for bank and mobile money |
| `POST /quotes/:id/revive` | `{ok}` | Expired becomes Checking; staff reactivate for 14 days or write an updated quote |
| `GET /orders/:id` | `Order` | Created only after staff approve the deposit |
| `POST /orders/:id/payments` | `{ok}` | The other 50%; same methods and proof rules; status becomes payment being checked |
| `POST /orders/:id/files` | `OrderFile` | Staff set state: approved, needs correction, rejected |
| `POST /messages` | `{ok}` | Topic, text or voice note, optional picture; tied to a quote or order; replies by email and WhatsApp |
| `POST /call-requests` | `{ok}` | Please call me |
| `GET /quotes` | `Quote[]` | My quotes list (signed-in customer only). Tag and next step are worked out from the tag |
| `GET /orders` | `Order[]` | My orders list. An order exists only after staff approve the deposit |

**Staff area (admin).** Staff sign-in only: Prince and Galf (SRS FR-85). Types: `AdminData`, `AdminRequest`, `AdminPayment`, `AdminMessage`, `AdminRevive`, `AdminArtwork`, `AdminJob` in `contract.ts`. Every write records who did it and when (FR-93).

| Call | Returns | Notes |
|---|---|---|
| `GET /admin/dashboard` | `AdminData` | Queues, jobs in progress, sales (day, week, month), order counts, recent activity |
| `GET /admin/quote-requests/:id` | `AdminRequest` | Customer, items, answers, liked pictures, files, description, voice note, questions |
| `POST /admin/quote-requests/:id/quote` | `{ok}` | Staff price each item, transport, turnaround. Sends a link by email and WhatsApp. Valid 14 days |
| `POST /admin/payments/:id/approve` | `{ok}` | Cash needs approval only. Bank and mobile money need a proof picture first. Deposit approval creates the order |
| `POST /admin/payments/:id/reject` | `{ok}` | Needs a reason; customer is told |
| `POST /admin/payments/:id/proof` | `{ok}` | Staff upload proof on the customer's behalf; records uploader and time |
| `POST /admin/messages/:id/reply` | `{ok}` | Reply shows under the quote or order; customer told by email and WhatsApp |
| `POST /admin/revives/:id/decision` | `{ok}` | `reactivate` (new 14 days) or `updated-quote` |
| `POST /admin/artwork/:id/review` | `{ok}` | `approved`, `needs correction` (with note) or `rejected` |
Not in the contract on purpose: prices on public pages, cart, checkout, card payment, discount codes, re-order, saved addresses, proof approval by the customer, cancel by the customer.
