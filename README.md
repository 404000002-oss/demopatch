# DemoPatch

[简体中文](README.zh-CN.md) · [Try the live demo](https://404000002-oss.github.io/demopatch/)

DemoPatch turns a webpage change into an interactive before-and-after comparison. One recording drives both pages, and the result is a link you can put in a pull request.

Click **Replay** to see a sample video review workflow. Both versions receive the same note and button clicks. The before page asks you to choose a take. The after page uses the active take and includes the note in its handoff preview. These are illustrative sample pages.

## Compare your own pages

1. Clone this repository and run `python -m http.server 8000` from the repository root. Open `http://localhost:8000/`.
2. Put both versions beneath the DemoPatch site root and load `bridge.js` on each page.
3. Give corresponding controls matching names in both versions.

   ```html
   <input data-demo-text="review-note" aria-label="Review note">
   <button data-demo="save-note">Save note</button>
   <script src="../bridge.js" defer></script>
   ```

4. Enter the paths under **Use your own pages**. Start **Record steps**, interact with the Before page, then stop the recording.
5. **Replay** resets both pages and performs the steps. Publish both pages with DemoPatch to a shared HTTP(S) host before using **Copy share link** for reviewers.

Use test pages with disposable state and dummy input. Recorded text is visible to anyone with the link. DemoPatch runs in the browser and stores each recording in the link fragment. The first version supports marked buttons and marked text fields on same-origin HTML pages. Replays are best suited to self-contained interactions with repeatable starting state.

[MIT License](LICENSE)
