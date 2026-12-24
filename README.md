# Ammar Belal — portfolio

One page, English, built with Vite and React 18. Three.js draws the phone that turns as you
scroll; everything else is React components and CSS.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # static build in dist/
npm run preview  # serve the build locally
```

## Deploy to Vercel

1. Push this folder to a new GitHub repo.
2. On vercel.com: **Add New → Project**, import the repo.
3. Framework preset **Vite**, build command `npm run build`, output directory `dist`. Vercel
   fills these in from `package.json`; you do not need a `vercel.json`.
4. Deploy.

From a terminal, in this folder: `npx vercel`, then `npx vercel --prod`.

Any static host works the same way: Netlify, Cloudflare Pages, GitHub Pages. The build is a
plain folder of files.

## Files

```
src/App.jsx            the page and all the text
src/styles.css         layout, type, mobile rules
src/scene.js           the Three.js scene, the scroll behaviour, the fallback
src/screens.js         the five screens drawn inside the phone
public/assets/         screenshots used on the page
```

## How the 3D part works

`src/scene.js` builds one Three.js scene: a phone body, a screen whose texture is a 2D canvas,
a glow plane behind it and a dust particle field. The scroll position drives the phone's
rotation, its tilt, the camera distance and which screen is showing. `src/screens.js` draws
those screens: the two real screenshots from the live restaurant menu, the chat screen of the
WhatsApp assistant, and two labelled placeholders. Screens crossfade over 0.4 s.

The scene only exists once the text is on screen. `three` is imported dynamically, so it ships
as its own chunk and does not delay the first paint. If WebGL is missing, or the chunk fails to
load within four seconds, the page adds `no-3d` to `<body>` and shows
`public/assets/phone-fallback.jpg` instead of the canvas. Nothing else changes.

Guards that are deliberate and worth keeping:

- the renderer's pixel ratio is capped (1.7 on phones, 2 on desktop)
- rendering stops when the canvas is off screen or the tab is hidden
- `prefers-reduced-motion` turns off the idle bobbing, the particle drift and the reveal
  animation; scrolling still turns the phone, because the visitor is doing it
- the layout is two columns above 900px and a fixed phone band with a scrolling text pane below
  it, so nothing overlaps on a phone

## Screenshots

| File | What it is | Size |
| --- | --- | --- |
| `menu.jpg`, `cart.jpg` | the live restaurant menu, top of page and with a cart | 430×932 |
| `menu-card.jpg` | crop of `menu.jpg`, used in the project 1 card | 620×465 |
| `assistant-chat.jpg` | the WhatsApp assistant, chat page | 1440×900 |
| `assistant-whatsapp.jpg` | the WhatsApp assistant, linking a number | 1440×900 |
| `assistant-chat-mobile.jpg` | the same chat page at phone size, used on the 3D screen | 430×932 |
| `phone-fallback.jpg` | still image of the phone, shown without WebGL | 1059×1350 |

The restaurant screenshots were taken on 24 Dec 2026 from
https://restaurant-menu-demo-six.vercel.app at phone size. The assistant screenshots were taken
the same day from the project's own web app, signed in with a demo account.

## Placeholders to fill before publishing

1. **Contact, email or phone.** `src/App.jsx`, contact section: `[ add your email or number here ]`.
2. **Contact, Freelancer profile.** `src/App.jsx`: `[ paste your profile link here ]`. To make it
   clickable, wrap it in `<a href="...">`.
3. **Clinic screenshot.** Put the image in `public/assets/clinic.jpg` and replace the
   `<figure className="shot shot--empty">` contents in the clinic section with
   `<img src="/assets/clinic.jpg" alt="Clinic dashboard with pending and confirmed bookings" />`.
   The slot is 4:3.
4. **Dawa screenshot.** Same, with `/assets/dawa.jpg` in the Dawa section.
5. **The phone's placeholder screens.** `src/screens.js` draws the clinic and Dawa screens with
   the text "Screenshot coming". Once those projects have screenshots, add them to the list in
   `init()` the way `assistant` is added.

If the phone's body or lighting changes, capture a new `phone-fallback.jpg` from the page.

## Editing the text

All the words are in `src/App.jsx`. Each `<section className="section" data-screen="...">`
carries the name of the screen the phone shows while that section is on screen: `menu`, `cart`,
`assistant`, `clinic`, `dawa`, `contact`.
