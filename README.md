# First Light · files for the studio site

Built files only, served by GitHub Pages to the First Light pages on felipesayao.studio (one Webflow embed per page loads them).

- `live/`: https://www.felipesayao.studio/first-light-project/first-light (engine 0.36 since 19 Dec 2026: the same files as `speed/`, tested there by Felipe: cloud march 3.19 → 0.60 ms, scrolling 64 → 72 fps; before that 0.35.1, site commit 1299aa3; 0.33.1 until 12 Dec, commit 69d788f)
- `speed/`: the test slot for the next engine build, https://www.felipesayao.studio/first-light-project/first-light-speed (engine 0.36 since 19 Dec 2026, branch `first-light-0.36`: 0.35.3b plus the Sky Pro cloud lessons, a lattice march (one texel of each 2 × 2 block per frame while the camera moves, 4 × 4 at rest) and a 2-step light march behind thick cloud. `?gd-clouds=old` gives 0.35.3b's cloud in the same page; `?gd-lattice=0|2|4` and `?gd-cloudlight=full` switch the two parts singly. 0.35.3b was commit 9f3d7d6)

Monitor on both: five quick taps or clicks on the dock's name, or `?monitor` in the page's address.
Made from the private `gpu-destroyer` repo (examples/first-light-webflow). Do not edit here: rebuild and push.
