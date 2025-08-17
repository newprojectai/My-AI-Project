# MY project — AI Video (Kling-style)

A lightweight, dark-themed landing page that lets users generate AI videos via **Pika API** (free to start).  
Front-end is static (HTML/CSS/JS). API key stays safe in a **serverless function**.

## ✨ Features
- Prompt → video flow with status updates & polling
- Clean dark UI inspired by modern AI sites
- Serverless proxy (`/api/pika`) so your API key is not exposed
- Deploy-ready for **Vercel** (free tier)

## 🚀 Quick Start (Vercel)
1. **Fork / upload** this folder to a GitHub repo.
2. Go to **Vercel** → **New Project** → import the repo.
3. Add **Environment Variables** in Vercel Project Settings:
   - `PIKA_API_KEY` = your Pika API key
   - `PIKA_API_BASE` = (optional) e.g. `https://api.pika.art/v1`
4. Deploy. Visit your site URL and start generating videos.

> The exact Pika endpoints/fields may change. Check Pika docs and, if needed, adjust `/api/pika.js` accordingly.

## 🧪 Local Test (without Vercel)
You can run a simple static server to preview the front-end:
```bash
# from this folder
python3 -m http.server 8080
# open http://localhost:8080
```
> The **/api/pika** route won't work locally unless you run it via Vercel (`vercel dev`) or replace it with your own local proxy.

## 🔐 Why the serverless function?
Front-end only would expose your API key. By sending requests to `/api/pika`, your key stays on the server.

## 🛠 Customize Branding
- Change the site name in `index.html` (search for “MY project”).
- Edit colors in `style.css`. Look for CSS variables like `--primary`.
- Swap the hero video placeholder in `index.html` or remove it.

## 🧩 Using a different provider
If you prefer Replicate or Runway, replace the logic in `/api/pika.js` with their API calls, but keep the same response shape:
```json
{ "status": "succeeded", "video_url": "https://..." }
```

## ⚖️ Legal
Only use your own text, media, and branding. Do not copy proprietary content or trademarks from other sites.
