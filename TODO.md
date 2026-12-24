# TODO

- [ ] **Fix the loading problem (before going live).** On slow connections the
  page can get stuck on the "Loading" screen. The 3D loader in
  `site/index.min.js` gives up with `DracoDecoderModule not found` if
  `site/third_party/draco/draco_wasm_wrapper.js` arrives more than 5 seconds
  after `draco_decoder.wasm`. Likely fix: load the wrapper script earlier, from
  `site/index.html`. The bug comes from the original site.
- [ ] **Change where the flyers link.** Clicking Track #2 or Track #3 on the
  start screen still opens a Genesis Noir page (`window.open` calls in
  `site/index.min.js`). Idea: First Gig opens Dates, Improvising opens Listen.
- [ ] **Change the "Starring" line.** Hovering over the headshot shows
  "Starring No Man, Miss Mass, Golden Boy", the game's characters. Idea:
  "Starring Zion Ortiz". Keep the small credits line below it. The text is a
  mesh in `site/scene/xref/footertext.glb`; `retitlePoster` in
  `site/portfolio/portfolio.js` shows how the "Track #1" line was replaced.
- [ ] **Replace the placeholder text** in `site/portfolio/content.js`:
  - [ ] About: intro sentence, two paragraphs, band members
  - [ ] Listen: recordings, with mp3s (in `site/portfolio/audio/`) or links
  - [ ] Dates: upcoming shows
  - [ ] Contact: kinds of gigs, email, Instagram, Bandcamp, YouTube
