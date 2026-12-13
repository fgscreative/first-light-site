# First Light · files for the studio site

Built files only, served by GitHub Pages to the First Light pages on felipesayao.studio (one Webflow embed per page loads them).

- `live/`: https://www.felipesayao.studio/first-light-project/first-light (engine 0.35.1 since 12 Dec 2026; before that 0.33.1, commit 69d788f)
- `speed/`: the test slot for the next engine build, https://www.felipesayao.studio/first-light-project/first-light-speed (engine 0.35.3b since 13 Dec 2026, branch `first-light-0.35.3`, with a diagnostic test result: everything in 0.35.2 (weak graphics chips start on Light, a failed start remembered for 30 days, desktop pixel budget 3.3 MP) plus GPU time per pass in the monitors, a governor that ignores queue-inflated GPU readings and settles after four reversals, and one retry on a lighter profile after a lost graphics device; 0.35.2 was commit 1bdd117)

Monitor on both: five quick taps or clicks on the dock's name, or `?monitor` in the page's address.
Made from the private `gpu-destroyer` repo (examples/first-light-webflow). Do not edit here: rebuild and push.
