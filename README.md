# ProFix Plumbing Services website

A one-page website written in Python (Flask). You can host it in two ways:

| Option | What runs on the server | Security | Best for |
|---|---|---|---|
| **A. Static export (recommended)** | Nothing, just files | Highest: no code to attack | Namecheap shared hosting, any cPanel host, Netlify, Cloudflare Pages |
| **B. Python app** | Flask via Passenger | High: strict headers, GET-only, no database | Hosts with "Setup Python App" in cPanel |

## Editing the site

All the text is in **`content.py`**: services, tiling, job photos, reviews and FAQ.

- **Job photos:** copy photos into `static/images/work/`, then set `"img": "your-photo.jpg"` on an item in `WORKS`.
- **Reviews:** fill in `text`, `name` and `place` in `REVIEWS`. Only use real reviews, with the customer's permission.
- **Phone / WhatsApp:** change `phone` and `phone_display` in `BUSINESS`.
- **Your domain:** set `site_url` in `BUSINESS` (e.g. `https://www.profixplumbing.co.zw`) to get a sitemap for Google.

## First-time setup on your computer

```bash
python -m venv .venv
```

Windows: `.venv\Scripts\activate`, Mac/Linux: `source .venv/bin/activate`

```bash
pip install -r requirements.txt
```

```bash
python app.py
```

Open http://127.0.0.1:5000 to preview.

## Option A: publish as a static site (Namecheap or any host)

```bash
python build_static.py
```

This creates a `dist/` folder. On Namecheap:

1. Log in to cPanel and open **File Manager**, then **public_html**.
2. Upload everything **inside** `dist/`. In File Manager settings, tick "Show hidden files" and check that `.htaccess` was uploaded too. It holds the security settings.
3. In cPanel, open **SSL/TLS Status** and run **AutoSSL** so the site has HTTPS (free).

Every time you change `content.py` or add photos, run `python build_static.py` again and re-upload.

Netlify / Cloudflare Pages: drag the `dist/` folder in. The `_headers` file applies the same security settings.

## Option B: run the Python app on Namecheap

1. In cPanel, open **Setup Python App**, then **Create Application**. Pick Python 3.10 or newer. Set the application root to e.g. `profix` and the URL to your domain.
2. Upload this project (without `.venv` and `dist`) into that application root.
3. Set the startup file to `passenger_wsgi.py` and the entry point to `application`.
4. Under "Configuration files", add `requirements.txt` and click **Run Pip Install**.
5. Add environment variables:
   - `FORCE_HTTPS` = `1`
   - `TRUSTED_HOSTS` = `yourdomain.com,www.yourdomain.com`
6. Click **Restart**. Turn on AutoSSL as in option A.

## What makes it secure

- **Nothing to break into.** There's no login, database, file upload or server-side form. The quote form only builds a WhatsApp message in the visitor's browser, and nothing is stored.
- **Content Security Policy.** Only the site's own script runs. Inline scripts, other websites' scripts, plugins and framing are blocked. The only outside resource allowed is Google Fonts.
- **Security headers on every page:**
  - `X-Frame-Options: DENY` stops clickjacking.
  - `X-Content-Type-Options: nosniff`.
  - Strict referrer policy.
  - `Permissions-Policy` turns off camera, microphone, location and payment.
  - `Cross-Origin-Opener-Policy`.
  - HSTS once HTTPS is on.
- **HTTPS forced** with a 301 redirect.
- **GET/HEAD only.** Any other request method is refused.
- **Auto-escaping.** All text from `content.py` is escaped, and the JavaScript never uses `innerHTML`, so nothing can inject code into the page.
- **Safe photos.** Photo file names are stripped of folders (no `../` tricks), and a missing photo falls back to the placeholder.
- **No directory listing, hidden files blocked, server signature hidden** (`.htaccess`).
- **Debug mode is never on.** Flask 3.1 is pinned in `requirements.txt`. Update it now and then with `pip install -U flask`, and re-test.

You can check the live site at https://securityheaders.com after publishing. It should score an A.

## Option C: GitHub Pages (free)

The ready-built site for GitHub Pages is in the `docs/` folder.

1. On GitHub, open the repository, then **Settings**, then **Pages**.
2. Under "Build and deployment", choose **Deploy from a branch**, branch **main**, folder **/docs**, and save.
3. After a minute the site is live at `https://<your-username>.github.io/profix-plumbing/`.

GitHub Pages is free for **public** repositories. A private repository needs a paid GitHub plan for Pages.

After changing `content.py` or adding photos, rebuild the Pages copy and push it:

```bash
python build_static.py docs /profix-plumbing/
```

GitHub Pages ignores `.htaccess` and `_headers`, so the extra security headers only apply on Namecheap (Option A/B) or Netlify/Cloudflare. The site itself stays safe there: it has no server code, no login and no forms that send data, and it loads only its own files and Google Fonts.

## Option D: Vercel (free)

The ready-built site for Vercel is in the `site/` folder, with `site/vercel.json` holding the security headers.

**From GitHub (works on a phone):**

1. Sign in at https://vercel.com with your GitHub account.
2. Go to https://vercel.com/new and **Import** the `profix-plumbing` repository. Private repositories are fine.
3. Set **Root Directory** to `site` (tap **Edit** next to it) and **Framework Preset** to **Other**. Leave the build settings empty.
4. Tap **Deploy**. You get a link like `https://profix-plumbing.vercel.app`.

Every push to GitHub updates the Vercel site automatically. After changing `content.py` or adding photos, run `python build_static.py site` and push.

**From a computer**, with Node.js installed: unzip `profix-vercel.zip`, open a terminal in that folder and run `npx vercel deploy --prod`.
