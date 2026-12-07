# إياد ستور — Eyad Store (static demo)

A static storefront demo for **إياد ستور**. No backend: the catalogue is a JS file, the
cart lives in the browser's localStorage, and checkout only shows a demo order number.
**No real orders, no payment, no shipping.**

Live: https://tamralz22wrong-creator.github.io/ecommerce-demo/

## What it does

- Product grid with search, category filter and price sort (all in the browser, no reload)
- Product page with quantity and stock state
- Cart: add, change quantity, remove, live totals (persisted in localStorage)
- Checkout form with validation, then a demo confirmation page with an order number
- Fully RTL Arabic, responsive from 360px up

## Files

```
index.html        product grid + search/filter/sort
product.html      product detail (?id=1)
cart.html         cart
checkout.html     delivery form + order summary
success.html      demo confirmation
css/store.css     styles
js/data.js        catalogue (name, category, price, stock, image)
js/app.js         all the page logic
images/           product photos (see CREDITS.md)
selftest.html     browser smoke test: open it and it prints pass/fail lines
```

## Run locally

```bash
python3 -m http.server 8000
# open http://localhost:8000/
```

## Smoke test

Open `/selftest.html` in a browser. It walks the whole flow in an iframe (grid, images,
search, filter, sort, add to cart, totals, checkout validation) and prints one line per
check. Expected total for the scripted cart: 349 + (2 × 189) = **727.00 ج.م**.

## Notes

- This repo is the **demo only**. The real application (Django + DRF, same catalogue,
  server-side cart and orders) is https://github.com/tamralz22wrong-creator/ecommerce
- Images are from Pexels under the Pexels License, see [CREDITS.md](CREDITS.md).
