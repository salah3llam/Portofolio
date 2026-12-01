# SALAH ALLAM® | VISUALS

The portfolio website of **Salah Allam**, video editor and motion designer based in Cairo.
A cinematic single page built with plain HTML, CSS and JavaScript plus custom WebGL: no framework,
nothing to install and no build step.

![SALAH ALLAM® | VISUALS](assets/og.jpg)

**العربي:** دليل التعديل والرفع ← [README.ar.md](README.ar.md)

## What's inside

- **Intro**: a "Click to Enter" gate (it also unlocks sound), then the logo is cut and reassembled on a 3D edit timeline.
- **Hero**: scrolling flies the camera through a star field and the pieces of the S into the red playhead,
  which opens as a rift onto the showreel.
- **Showreel and work**: every card cuts between five real frames of its video; the Adobe player only loads
  when a video is opened, so the page stays light.
- **Inside the cut**: a monitor plays a fast-cut teaser, then you dive into a red world where lines type
  themselves and get cut.
- **Trusted by**: client logos orbit the title on two tilted 3D rings, biggest names first.
- **About**: a black-and-white portrait; the cursor turns it to ink that reveals a second version underneath.
- **Sound**: every effect is synthesized live with the Web Audio API (no audio files). Toggle it with the
  Sound button or the `M` key.
- Smooth scrolling (Lenis) on desktop, native scrolling on phones, and `prefers-reduced-motion` switches the
  big motion off.

## Files

| Path | What it is |
|---|---|
| `index.html` | the page |
| `styles.css` | all styles; colour and type tokens sit at the top |
| `js/data.js` | **the content**: videos, categories, clients, contact links |
| `js/core.js` | main loop, smooth scroll, intro, cursor, header, navigation dock, video player |
| `js/sections.js` | the sections: showreel, work, Inside the cut, clients orbit, experience, services, contact, rewind |
| `js/gl.js` | WebGL intro, hero flight and playhead portal |
| `js/portrait.js` | WebGL ink portrait in About |
| `js/sfx.js` | synthesized sound effects |
| `js/perf.js` | speed test, loaded only with `?perf=1` in the address (measures every part of the page on the device) |
| `assets/posters/` | one cover per video: `<id>.webp` (74 videos), loaded only when you get near it |
| `assets/frames/` | five frames per video: `<id>-1.webp` … `<id>-5.webp` |
| `assets/clients/` | client logos as white, transparent PNGs (sizes evened out automatically) |
| `assets/img-data.js`, `assets/img-alter.js` | the portrait and its "other" version, embedded as data |
| `assets/salah-cutout.webp` | portrait shown when WebGL isn't available |
| `assets/logo.svg` | logo and favicon |
| `assets/og.jpg` | link-preview image (1200×630) |
| `README.md`, `README.ar.md` | this file and the Arabic guide |
| `LICENSE` | all rights reserved |
| `.gitignore`, `.nojekyll` | keep macOS files out of git; let GitHub Pages serve every file as is |

## Run it locally

Any static web server works, for example:

```bash
python3 -m http.server 8080
```

Then open http://localhost:8080.

## Deploy

There is no build step and nothing to configure.

- **Vercel, Netlify or Cloudflare Pages**: import this repository with the framework preset set to "None" (or
  "Other") and the output directory set to the root.
- **GitHub Pages**: Settings → Pages → Branch `main`, folder `/ (root)`.

Once the site has its address, change `og:image` in `index.html` to the full URL (for example
`https://salahallam.com/assets/og.jpg`) so WhatsApp and social link previews show the image.

## Editing

- Videos, clients, email, WhatsApp and Instagram: `js/data.js`.
- A new client: save the logo in white on transparent as `assets/clients/<slug>.png` (the site doesn't recolour it) and add a line to `clients`
  (the list order is the display order; the first 12 ride the inner ring).
- Brand colour and fonts: the top of `styles.css` (`--red`, `--bg`, `--fg`).

## Credits

Fonts: Archivo, JetBrains Mono and Noto Kufi Arabic (Google Fonts). Smooth scrolling:
[Lenis](https://github.com/darkroomengineering/lenis) 1.1.20 via jsDelivr. Video playback: Adobe Creative Cloud embeds.

## License

© 2026 Salah Allam. All rights reserved; see [LICENSE](LICENSE). Client names and logos belong to their
owners and appear only as a record of past work.
