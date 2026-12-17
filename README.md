# Twins توينز — website

Bilingual (English / Arabic RTL) static site with online ordering, a drink customizer, Paymob payments, live "open now" branch status, reservations, catering requests and a photo gallery. No build step and no framework.

## Files you will edit

| File | What's in it |
|---|---|
| `js/menu.js` | Every menu item, price, size, option and category. Change a price here and it updates the site **and** the payment server. |
| `js/config.js` | Branches (address, phone, WhatsApp, **opening hours**), contact links, InstaPay handle, delivery fee, seasonal banner. (`offers` is kept but no longer shown: the Combos & offers section was removed.) |
| `js/i18n.js` | All interface text in English and Arabic. |
| `js/experience.js` | Photos and captions for **The Twins Experience** page (`experience.html`). Add a photo to `assets/img/gallery/` and list it in `PHOTOS` with its tags (`food`, `places`, `nights`). |
| `assets/img/menu/` | Item photos. The file name matches the item's `img` field (`.jpg` for zalabia/tea/agashi, `.webp` for the rest). |

## Run locally

Any static server works, for example:

```
npx serve .
```

Online card payment only works once deployed with the Netlify function. Locally, checkout falls back to a clear message and cash/InstaPay/WhatsApp still work.

## Deploy (Netlify)

1. Drag the folder onto app.netlify.com/drop, or connect the folder's Git repo.
2. In **Site settings → Environment variables**, add:
   - `PAYMOB_SECRET_KEY` and `PAYMOB_PUBLIC_KEY` (Paymob dashboard → Settings)
   - `PAYMOB_CARD_INTEGRATION`, the integration ID for online cards
   - `PAYMOB_WALLET_INTEGRATION` (optional), the integration ID for mobile wallets
   - `PAYMOB_NOTIFICATION_URL` (optional), a webhook for transaction callbacks
3. Redeploy. `/api/create-payment` then returns the Paymob checkout link.

### How ordering works
- **Egypt branches:** card or wallet (Paymob), InstaPay, or cash. After payment, Paymob sends the customer back to the site, and the order opens in WhatsApp to the branch with a "paid" mark and a reference number.
- **Sudan branches:** the order goes to the branch's WhatsApp (cash or Bankak).
- Prices are recalculated on the server from `js/menu.js`, so they can't be tampered with in the browser.
- **Before going fully live:** add a Paymob webhook (with HMAC verification) that confirms each payment on the server, rather than relying only on the redirect.
- Table QR codes: link to `https://yoursite/?table=12#menu` and checkout pre-selects dine-in at table 12.

### Reservations & catering

Both forms now open as dialogs from the ☰ menu (top right), not as homepage sections. Links to `index.html#reserve` or `#catering` open the matching dialog.
Both forms open WhatsApp with a ready-made message. To also get them by email, create a free form at formspree.io and paste its URL into `formspree` in `js/config.js`.

## To confirm with Twins (placeholders now in the site)

- [ ] **Opening hours** for every branch (all set to 09:00–02:00). "Open now" depends on these.
- [ ] **Egypt WhatsApp number** for orders and catering (currently 01207061111) and each branch's own number.
- [ ] **Craft Zone (Block 9)**: city, full address and phone.
- [ ] **Port Sudan** (2 locations): are both official Twins branches?
- [ ] **Pistachio zalabia large price**: the printed menu says 130 (lower than medium); the site uses 230.
- [ ] Prices for **karkade, tabaldi, iced chocolate and qashtota** (shown as "ask staff").
- [ ] **InstaPay** handle and account name.
- [ ] **Delivery fee** and delivery areas (currently "confirmed on WhatsApp").
- [ ] Hero slideshow photos (`assets/img/hero/slide-1..6`, desktop + `-m` mobile crops) and their captions in `js/app.js` (HERO_CAPS).
- [ ] Paymob account, keys and integration IDs.
- [ ] Domain name, then update `og:url` and the JSON-LD in `index.html`.

## Photo credits
Zalabia, tea, agashi, branch and gallery photos are from Twins' own Facebook page. Other dishes and drinks use free-licence photos from Unsplash. Swap in Twins' own shots whenever available, keeping the same file names.
