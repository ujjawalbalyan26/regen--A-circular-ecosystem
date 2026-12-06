# REGEN Website — Operating Guide

REGEN is a responsive, multi-page storefront and brand website for an India-first sustainable personal-care company. The site combines product discovery, a browser-based shopping cart, checkout details, waitlist capture, and educational content about REGEN's closed-loop model.

## Technology

- Semantic HTML pages with shared navigation and footer patterns
- A single responsive CSS design system in `assets/style.css`
- Vanilla JavaScript in `assets/app.js` for navigation, forms, cart state, checkout, and page interactions
- Browser `localStorage` for temporary cart and order-confirmation state
- Netlify static hosting with no build step

## Run locally

No dependencies are required. From the project root, serve the files with any static file server, then open the local URL:

```bash
npx serve .
```

Opening `index.html` directly also works for most browsing, although a local server provides behavior closer to production.

Everything you need to run, connect, edit, and publish your site. No coding background required — most tasks are copy, paste, and drag-and-drop. Follow the sections in order the first time.

---

## 1. What you have

A fast, India-first website made of plain files. No server or database to manage. It has story pages, a waitlist, **and a shop** (product listing → cart → order confirmation).

```
regen-site/
├─ index.html               ← Home (open this one first)
├─ products.html            ← Shop (product listing)
├─ cart.html                ← Cart + checkout
├─ order-confirmation.html  ← Order confirmation
├─ join.html                ← Join the waitlist
├─ why-regen.html           ← The problem + why REGEN (combined)
├─ how-it-works.html · mission.html · roadmap.html · faq.html
├─ README.md                ← This guide
└─ assets/
   ├─ style.css   ← All styling (colours, fonts, layout)
   ├─ app.js      ← All behaviour: waitlist, cart, checkout, WhatsApp
   └─ logo.png    ← Your logo
```

**Golden rule:** keep all these files together in the same folder. Pages link to each other and to `assets/` using relative paths, so moving files apart breaks links and styling.

**How the shop works (important):** the site has no online payment. A customer adds items to a cart (saved in their browser), fills in name / phone / address at checkout, and places the order. The order is (a) saved so it shows on the confirmation page, (b) optionally recorded to a Google Sheet, and (c) optionally sent to you on WhatsApp. You then contact them to confirm delivery and payment (cash on delivery works well). Set up sections 3–5 to receive orders.

---

## 2. Preview it on your computer
1. Unzip the folder.
2. Double-click `index.html` — it opens in your browser.
3. Use the top menu (including **Shop** and the cart icon) to move around.

You don't need internet for this, except the web fonts, which load online.

---

## 3. Connect the WAITLIST to Google Forms (≈ 2 min)

Collects **Name, Email, City** into a Google Sheet.

1. Go to **https://forms.google.com** → **Blank form**, title it `REGEN Waitlist`.
2. Add three **Short answer** questions in order: `Name`, `Email` (set it Required + email validation via the ⋮), `City`.
3. **Responses** tab → green **Sheets** icon → **Create** (this is where signups land).
4. Get two things:
   - **POST url:** click **Send** → link (🔗) → copy the `/viewform` link → change `viewform` to `formResponse`.
   - **Field ids:** ⋮ menu → **Get pre-filled link** → type test values → **Get link** → copy. The link contains `entry.XXXXXXXXX` for each question, in order Name, Email, City.
5. Open `assets/app.js`, find the `WAITLIST` block near the top, and fill it in:
```js
const WAITLIST = {
  formActionUrl: "https://docs.google.com/forms/d/e/AAA/formResponse",
  fields: { name:"entry.111", email:"entry.222", city:"entry.333" }
};
```
Save. Done. (Until filled in, the form shows its confirmation but stores nothing — it fails safely.)

---

## 4. Connect ORDERS to Google Forms (≈ 3 min)

Records every shop order into a Google Sheet.

1. Create another form (**https://forms.google.com** → Blank), title it `REGEN Orders`.
2. Add these questions:
   - `Name` — Short answer
   - `Phone` — Short answer (Required)
   - `Email` — Short answer
   - `Address` — Paragraph
   - `City` — Short answer
   - `Pincode` — Short answer
   - `Order details` — **Paragraph** (this holds the list of items)
   - `Total` — Short answer
3. **Responses** tab → **Sheets** icon → **Create**. This sheet is your live orders list.
4. Get the **POST url** and the **field ids** exactly as in Step 3.4 above (Send → link → `formResponse`; and ⋮ → Get pre-filled link for the `entry.` ids — there's one per question, in the order above).
5. Open `assets/app.js`, find the `ORDERS` block, and fill it in — match each `entry.` id to the right field:
```js
const ORDERS = {
  formActionUrl: "https://docs.google.com/forms/d/e/BBB/formResponse",
  fields: {
    name:"entry.11", phone:"entry.22", email:"entry.33", address:"entry.44",
    city:"entry.55", pincode:"entry.66", order:"entry.77", total:"entry.88"
  }
};
```
Save. Now every placed order appears as a row in your Orders sheet, with the item list in “Order details”.

> Even before you set this up, orders still work: the customer sees the confirmation page with an order reference, and WhatsApp (below) still sends you the order. The Google Sheet is simply your written record.

---

## 5. Turn on WhatsApp checkout (≈ 1 min) — recommended

Lets customers send their order straight to your WhatsApp, and adds a “Confirm on WhatsApp” button on the confirmation page.

1. Open `assets/app.js`, find this line near the top of the shop section:
```js
const WA_NUMBER = "";
```
2. Put your business number in international format, **digits only, no + or spaces**. For India, start with `91`:
```js
const WA_NUMBER = "919876543210";
```
Save. The WhatsApp buttons appear automatically. (Leave it `""` to hide them.)

---

## 6. See your orders & signups
- **Orders:** open the Google Sheet linked to your `REGEN Orders` form. Each row = one order (name, phone, address, city, pincode, item list, total). Sort by City to plan routes/rollout.
- **Waitlist:** open the Sheet linked to `REGEN Waitlist`.
- **WhatsApp:** orders also arrive as chat messages if you set `WA_NUMBER`.
- Each order also has a reference like `REGEN-260802-2192` shown to the customer — ask for it when they contact you.

---

## 7. Edit your products
Products live as “cards” inside `products.html`. To change one:
1. Open `products.html` in a text editor, **Find** the product name.
2. To change the **price**, edit it in two spots on that card: the visible `<span class="p-price">₹200</span>` **and** the button's `data-price="200"`. Keep them the same number (no commas in `data-price`).
3. To change **name** or **description**, edit the visible text and the button's `data-name="..."`.
4. To change the **pack size** shown, edit `<span class="p-unit">Pack of 3</span>` and the button's `data-unit="Pack of 3"`.

Adding or removing whole products (or changing the diaper sizes) means adding/removing a full card block — fiddly by hand. Easiest: send me an updated spreadsheet and I'll regenerate `products.html` for you.

**Use real product photos instead of the illustrations:**
1. Put your images in `assets/` (e.g. `assets/soap.jpg`).
2. On that product's card, replace the whole `<div class="p-media">…</div>` block with:
   `<div class="p-media"><img src="assets/soap.jpg" alt="Aloe Vera Soap" style="width:100%;height:100%;object-fit:cover"></div>`

---

## 8. Other common edits
- **Change wording** on any page: open the `.html`, Find the text, type your new text between the tags (don't touch the `< >`), save, refresh.
- **Stats:** in `why-regen.html`, edit the big number and its label inside each `stat` block.
- **Logo:** replace `assets/logo.png` with your file, keeping the name `logo.png`.
- **Social links:** in the footer of each page, find `aria-label="TikTok"` (and `LinkedIn`, `X`) and replace the nearby `href="#"` with your real URL. (Instagram is already linked.)
- **Colours:** in `assets/style.css`, the palette is at the very top under `:root` (`--forest`, `--sage`, `--gold`). Change a hex once and it updates everywhere.
- **Add your brand video (home page):** in `assets/app.js` find `const VIDEO_URL = "";` (in the ENRICH block near the bottom) and paste a YouTube/Vimeo **embed** link, e.g. `"https://www.youtube.com/embed/XXXXXXXX"` (use the *embed* url, not the watch url). The video then replaces the "Our story film" poster automatically. Leave it `""` to keep the placeholder.
- **Founder photo (mission page):** in `mission.html`, inside `<div class="founder-photo">…</div>`, replace the leaf `<svg>…</svg>` with `<img src="assets/founder.jpg" alt="Founder">` after adding your photo to `assets/`.

---

## 9. Publish it online (free)
Pick one. **Netlify Drop** is easiest.

- **Netlify Drop:** go to **https://app.netlify.com/drop** and drag the whole `regen-site` folder onto the page. You get a live URL instantly; make a free account to keep it and add a custom domain.
- **GitHub Pages:** create a repo, upload all files (keep the structure), then Settings → Pages → set branch to `main`.
- **Cloudflare Pages / Vercel:** create an account, upload the folder or connect a repo.

**Your own domain (e.g. regen.in):** buy it from any registrar, then follow your host's “custom domain” guide. The domain is the only thing that costs money.

---

## 10. Update the site after it's live
1. Edit files on your computer.
2. Re-upload (Netlify Drop: drag the folder again; GitHub: upload changed files).
3. Hard-refresh the live page (Ctrl/Cmd + Shift + R) to clear the cache.

---

## 11. Troubleshooting
- **Order/waitlist submits but nothing in the Sheet:** check the `formActionUrl` ends in `/formResponse`; check each `entry.` id maps to the right question; make sure required questions match. Test in a normal (non-incognito) tab.
- **WhatsApp button missing:** `WA_NUMBER` is empty or has a `+`/spaces. Use digits only, starting with country code.
- **Cart empties unexpectedly:** the cart is stored in the visitor's browser. Clearing browser data or using a different device/browser starts a fresh cart. That's normal for a site without accounts.
- **Page looks unstyled:** the `assets/` folder must sit next to the HTML files; don't rename it.
- **A link 404s:** all files must stay in one folder; don't rename the `.html` files.

---

## 12. Pre-launch checklist
- [ ] Waitlist Google Form connected (`WAITLIST` filled in `app.js`) and test signup lands in its Sheet
- [ ] Orders Google Form connected (`ORDERS` filled in `app.js`) and a test order lands in its Sheet
- [ ] `WA_NUMBER` set, and a test order opens WhatsApp with the right details
- [ ] Product names, prices, packs, and diaper sizes all correct
- [ ] (Optional) Real product photos added
- [ ] TikTok / LinkedIn / X links added in the footer (Instagram already done)
- [ ] Stats reviewed against a source you're comfortable citing
- [ ] Published, then opened on a phone to check mobile looks good and the cart works

That's it — you can take orders and grow your waitlist. 🌿
