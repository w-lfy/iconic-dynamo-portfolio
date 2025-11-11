# Iconic Dynamo Portfolio (MVP)

A tiny static portfolio site that behaves like a desktop: draggable icons, double-click to open windows, windows can minimize/maximize/resize and state is saved in the browser.

## What this package contains
- `index.html` — main page
- `styles.css` — styling (gradient background by default)
- `app.js` — functionality (dragging, windows, persistence)
- `icons/` — SVG icons used as desktop shortcuts
- `README.md` — this file

---

## Quick local test (no install)
1. Create a folder and copy the files & `icons/` folder into it.
2. Open `index.html` in your browser (double-click the file).
3. Try dragging icons, double-click to open windows, resize/minimize/maximize them.

---

## Deploy to GitHub Pages (easy)
1. Go to https://github.com and sign in (you said you already registered).
2. Click **New** to create a new repository.
   - Name it (e.g. `iconic-dynamo-portfolio`)
   - Set repository to **Public**
   - Do **not** initialize with a README (you can upload files manually)
3. On the repo page click **Add file → Upload files** and upload the files here.
4. Commit changes.
5. Go to **Settings → Pages** (or "Pages" on the left).
6. Under **Source**, choose `main` branch and `/ (root)` folder, then **Save**.
7. After a minute or two GitHub will provide a URL like `https://<your-username>.github.io/iconic-dynamo-portfolio/`.

Alternative: drag & drop the folder into Netlify or Vercel for deployment; both have GUI flows for static sites.

---

## How to add a new project
Open `app.js`. In the `projects` array add an object:

```js
{
  id: 'proj-5',
  title: 'New Project',
  icon: 'icons/your-icon.svg', // add your SVG file in icons/ folder
  type: 'image', // 'image' | 'video' | 'iframe' | 'html'
  content: { src: 'https://...' } // or { html: '<div>...</div>' }
}
```

- For `image` use direct image URLs (CDN or hosted).
- For `video` use direct mp4 URLs (hosted or CDN).
- For `iframe` use external embeds (Behance, Figma prototypes, etc.).
- For `html` you can include small HTML snippets (Lottie embed code, inline animations).

Then save and refresh the page — the new icon will appear.

---

## Change wallpaper
Open `styles.css`. The `.wallpaper` rules use a gradient by default.
To use an image, replace or uncomment the `background: url('my-wallpaper.jpg') ...` line and add your wallpaper image into the project folder.

---

## Notes & tips
- All state is stored in the browser (`localStorage`). This means each visitor gets their own saved layout.
- If you want a single canonical layout (for everyone), you could add a JSON file served from the repo and fetch it at load (we can add that later).
- SVG icons are great for crisp visuals; you can replace them with your polished icons as you design them.

---

## Next steps I can help with
- Create a downloadable zip for your repo.
- Walk you step-by-step through uploading to GitHub and enabling Pages (I can provide exact click-by-click instructions or screenshots).
- Convert to React/Vite (componentized) for bigger portfolios.
- Add Lottie support and simple animation-preview thumbnails.

Enjoy — and tell me which of the above next steps you want me to do now!
