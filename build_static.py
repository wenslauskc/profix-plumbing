"""
Export the whole site as plain files in  dist/  so it can be uploaded to ANY host
(Namecheap shared hosting, cPanel File Manager, Netlify, Cloudflare Pages, GitHub Pages...).

    python build_static.py                      -> dist/  (for your own domain)
    python build_static.py docs /profix-plumbing/   -> docs/  (for GitHub Pages)
    python build_static.py site                     -> site/  (for Vercel)

Then upload everything inside dist/ (including the hidden .htaccess file) to public_html.
A static site has no server code running at all, which makes it the most secure option.
"""
import os
import shutil

os.environ["FORCE_HTTPS"] = "0"      # the host handles HTTPS; we only render pages here

from app import app, SECURITY_HEADERS  # noqa: E402

ROOT = os.path.dirname(os.path.abspath(__file__))
import sys
DIST = os.path.join(ROOT, sys.argv[1] if len(sys.argv) > 1 else "dist")
if len(sys.argv) > 2:
    os.environ["SITE_BASE"] = sys.argv[2]

HTACCESS = """# ProFix Plumbing Services: security and performance settings for Apache / LiteSpeed
# (Namecheap shared hosting and most cPanel hosts use these.)

Options -Indexes
ServerSignature Off
DirectoryIndex index.html
ErrorDocument 404 /404.html

<IfModule mod_rewrite.c>
  RewriteEngine On
  # Always use HTTPS
  RewriteCond %{{HTTPS}} !=on
  RewriteCond %{{HTTP:X-Forwarded-Proto}} !https
  RewriteRule ^ https://%{{HTTP_HOST}}%{{REQUEST_URI}} [L,R=301]
  # Only allow normal page requests
  RewriteCond %{{REQUEST_METHOD}} !^(GET|HEAD)$
  RewriteRule ^ - [F]
</IfModule>

# Block hidden files (except the well-known folder used for SSL certificates)
<IfModule mod_rewrite.c>
  RewriteRule (^|/)\\.(?!well-known/) - [F]
</IfModule>

<IfModule mod_headers.c>
{headers}
  Header always set Strict-Transport-Security "max-age=31536000; includeSubDomains" "expr=%{{HTTPS}} == 'on'"
  Header unset X-Powered-By
  Header always unset X-Powered-By
</IfModule>

<IfModule mod_expires.c>
  ExpiresActive On
  ExpiresByType text/html "access plus 0 seconds"
  ExpiresByType text/css "access plus 7 days"
  ExpiresByType application/javascript "access plus 7 days"
  ExpiresByType image/svg+xml "access plus 30 days"
  ExpiresByType image/jpeg "access plus 30 days"
  ExpiresByType image/png "access plus 30 days"
  ExpiresByType image/webp "access plus 30 days"
</IfModule>

<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/css application/javascript image/svg+xml
</IfModule>
"""


def main():
    if os.path.isdir(DIST):
        shutil.rmtree(DIST)
    os.makedirs(DIST)
    shutil.copytree(os.path.join(ROOT, "static"), os.path.join(DIST, "static"))

    client = app.test_client()
    pages = {"/": "index.html", "/robots.txt": "robots.txt", "/sitemap.xml": "sitemap.xml",
             "/this-page-does-not-exist": "404.html"}
    import content
    if not content.BUSINESS.get("site_url"):
        pages.pop("/sitemap.xml")   # add site_url in content.py to get a sitemap
    for url, name in pages.items():
        resp = client.get(url, base_url="https://localhost")
        with open(os.path.join(DIST, name), "wb") as f:
            f.write(resp.data)

    headers = "\n".join(f'  Header always set {k} "{v}"' for k, v in SECURITY_HEADERS.items())
    with open(os.path.join(DIST, ".htaccess"), "w") as f:
        f.write(HTACCESS.format(headers=headers))

    # Same headers for Netlify / Cloudflare Pages
    with open(os.path.join(DIST, "_headers"), "w") as f:
        f.write("/*\n" + "".join(f"  {k}: {v}\n" for k, v in SECURITY_HEADERS.items())
                + "  Strict-Transport-Security: max-age=31536000; includeSubDomains\n")

    open(os.path.join(DIST, ".nojekyll"), "w").close()   # GitHub Pages: serve files as they are

    # Same headers for Vercel
    import json
    vercel_headers = [{"key": k, "value": v} for k, v in SECURITY_HEADERS.items()]
    vercel_headers.append({"key": "Strict-Transport-Security", "value": "max-age=31536000; includeSubDomains"})
    with open(os.path.join(DIST, "vercel.json"), "w") as f:
        json.dump({"cleanUrls": True, "trailingSlash": False,
                   "headers": [{"source": "/(.*)", "headers": vercel_headers}]}, f, indent=2)
    print("Built site in", DIST)
    for dirpath, _, files in os.walk(DIST):
        for fn in files:
            print("  ", os.path.relpath(os.path.join(dirpath, fn), DIST))


if __name__ == "__main__":
    main()
