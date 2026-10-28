# Demo dataset `shamsak_demo_v1`

Fictional marketplace data used to preview the Shamsak app: **50 products** from **10 demo stores**.
None of it is a real offer, store, review or price.

| Product type | Count | App category |
|---|---|---|
| Solar panels | 12 | `panels` |
| Batteries | 10 | `batteries` |
| Inverters | 10 | `inverters` |
| Charge controllers | 6 | `controllers` |
| Solar water pumps (pump + pump inverter) | 4 | `pumps` |
| Accessories and electrical protection | 8 | `accessories` |

## What marks a record as demo

Every store and product has all three of these fields:

```ts
datasetId: 'shamsak_demo_v1'
isDemo: true
dataOrigin: 'demo'
```

In the app, every demo product shows the label **«تجريبي»**, its price shows **«سعر تقديري»** with the estimated range, its rating says **«تقييم تجريبي»**, and Product Details explains that the store, price, stock and ratings are demo data. Demo stores never show the "verified" seal.

## Stores

`stores.ts` holds ten stores named «متجر تجريبي أ» … «متجر تجريبي ي» (Demo Store A–J). The names are generic on purpose, so none resembles a real business. Stores have **no** address, phone number, account, owner or reviews.

## Prices

All prices are **estimates in SDG** (`priceType: 'estimate'`). Each price records its method, range, references, the date checked (2026-10-28) and a confidence level. See `price-references.ts` for the sources.

- `usd_survey_converted`: a USD range from the shamsalnil.com Sudan market survey (August 2026) × **10,105 SDG/USD**, the Khartoum parallel-market rate reported by Sudan Tribune on 2026-10-21. The rate is stored on each price; nothing is converted silently. Bank (~4,200) and customs (5,631.76) rates are much lower, so real local prices may differ a lot.
- `usd_survey_interpolated`: the same, between two sizes the survey lists.
- `local_sdg_listing`: a price a Sudanese website lists in SDG (undated or 2026), shown with a −15% / +30% range because the pound has fallen since.
- `editorial_estimate`: no Sudan reference was found (controllers above 60 A, small sizes, accessories). Rough, **low confidence**.

## Specifications and images

Specifications are typical values for each class of product, not a manufacturer's datasheet. No real brand or model is named (`brandLabel: 'علامة تجريبية'`).

Images are only photos already bundled with the app (supplied by the project owner as free to use) and are marked as illustrative («صورة توضيحية»), or the category icon as a placeholder. Nothing is downloaded or hotlinked.

## Checking the dataset

```bash
npm run check:demo
```

It verifies counts, unique ids, store links (3–7 products per store), demo markers, price metadata, synthetic ratings, image licences and cleanup safety, then prints a dry-run cleanup report. It reads data only.

## Removing the dataset (manual)

There is no automatic deletion. `planDemoCleanup()` in `src/data/demo/cleanup.ts` is **dry-run only**: it reports which records would be removed and refuses to plan anything except `shamsak_demo_v1`. It selects a record only when `datasetId === 'shamsak_demo_v1'` **and** `isDemo === true`. It never selects by name, category or id pattern, and it reports a blocker when a real product uses a demo store or an order references a demo record.

1. In `src/data/catalog.ts`, set `INCLUDE_DEMO_DATASET = false` and check that the app shows no demo products.
2. Run `npm run check:demo` against the current data (including real stores, products and orders once they exist) and confirm `canProceed=true` with no blockers.
3. Delete this folder (`src/data/demo/shamsak-demo-v1`) and remove its import from `src/data/catalog.ts`. Legacy ids `demo-panel-550` and `demo-battery-5kwh` disappear with it.
4. Run `npx tsc --noEmit` and `npm run lint`.

When real data moves to a backend, run the same rule there: delete only rows where `dataset_id = 'shamsak_demo_v1' AND is_demo = true`, after checking that no orders, carts or real listings reference them.
