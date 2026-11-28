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
Not in the contract on purpose: prices on public pages, cart, checkout, card payment, discount codes, re-order, saved addresses, proof approval by the customer, cancel by the customer.
