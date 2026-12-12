# Shivam Firodiya — personal site

Static site: `index.html`, `style.css`, `script.js`. No build step.

## Preview locally
    cd website && python3 -m http.server 8000
Open http://localhost:8000

## Add your photography
1. Drop JPG/WebP files (about 1600px wide, under 500 KB each) into `photos/`.
2. In `script.js`, add entries to `PHOTOS` at the top, e.g.
   `{ src: "photos/ladakh.jpg", caption: "Pangong Tso, Ladakh" }`
   Videos: `{ video: "photos/clip.mp4", caption: "..." }` (keep clips short and small)
3. Set `PORTFOLIO_URL` to your Instagram / YouTube link.

## Host on GitHub Pages (free, recommended)
1. Create a repo named `shivv4m.github.io` on GitHub.
2. Push the contents of this folder to it:
       git init && git add . && git commit -m "Personal site"
       git branch -M main
       git remote add origin https://github.com/shivv4m/shivv4m.github.io.git
       git push -u origin main
3. Repo → Settings → Pages → Source: "Deploy from a branch", branch `main`, folder `/root`.
4. Live in a minute at https://shivv4m.github.io

## Or Render / Netlify / Vercel
- Render: New → Static Site → connect the repo → publish directory `.` → no build command.
- Netlify: drag this folder onto app.netlify.com/drop.

## Updating your résumé
Replace `Shivam_Firodiya_Resume.pdf` in this folder with the new one (same name).
