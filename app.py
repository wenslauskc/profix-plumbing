"""
ProFix Plumbing Services website (Flask).

Run locally:      python app.py            -> http://127.0.0.1:5000
Static export:    python build_static.py   -> dist/  (upload to any web host)
Namecheap Python: see README.md (uses passenger_wsgi.py)

Security design
- The site only serves pages. There is no login, no database, no file upload and
  no form that posts to the server, so there is nothing for an attacker to break into.
  The quote form is turned into a WhatsApp message inside the visitor's browser.
- Every response carries strict security headers (see SECURITY_HEADERS below),
  including a Content Security Policy that blocks inline and third-party scripts.
- Only GET/HEAD requests are accepted; anything else gets 405.
- Templates auto-escape all text, so content can never inject HTML.
- Debug mode is never switched on in production.
"""
import os

from flask import Flask, abort, render_template, request, redirect
from werkzeug.middleware.proxy_fix import ProxyFix

import content as C

app = Flask(__name__)

app.config.update(
    MAX_CONTENT_LENGTH=1024,          # no uploads: reject request bodies
    SESSION_COOKIE_SECURE=True,       # no sessions are used; safe defaults anyway
    SESSION_COOKIE_HTTPONLY=True,
    SESSION_COOKIE_SAMESITE="Lax",
    SEND_FILE_MAX_AGE_DEFAULT=60 * 60 * 24 * 7,   # cache static files for a week
    TEMPLATES_AUTO_RELOAD=False,
)

# Optional: lock the site to your domain(s), e.g. TRUSTED_HOSTS="profix.co.zw,www.profix.co.zw"
_hosts = [h.strip() for h in os.environ.get("TRUSTED_HOSTS", "").split(",") if h.strip()]
if _hosts:
    app.config["TRUSTED_HOSTS"] = _hosts

# Behind cPanel/Passenger or another proxy, trust one hop for scheme/host.
app.wsgi_app = ProxyFix(app.wsgi_app, x_for=1, x_proto=1, x_host=1)

FORCE_HTTPS = os.environ.get("FORCE_HTTPS", "1") == "1"

CSP = "; ".join([
    "default-src 'none'",
    "script-src 'self'",
    "style-src 'self' https://fonts.googleapis.com",
    "font-src https://fonts.gstatic.com",
    "img-src 'self' data:",
    "connect-src 'none'",
    "manifest-src 'self'",
    "base-uri 'none'",
    "form-action 'none'",
    "frame-ancestors 'none'",
    "object-src 'none'",
    "upgrade-insecure-requests",
])

SECURITY_HEADERS = {
    "Content-Security-Policy": CSP,
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
    "Cross-Origin-Opener-Policy": "same-origin",
    "Cross-Origin-Resource-Policy": "same-origin",
}


@app.before_request
def guard():
    if request.method not in ("GET", "HEAD"):
        abort(405)
    if FORCE_HTTPS and not request.is_secure and request.host.split(":")[0] not in ("127.0.0.1", "localhost"):
        return redirect(request.url.replace("http://", "https://", 1), code=301)


@app.after_request
def headers(resp):
    for k, v in SECURITY_HEADERS.items():
        resp.headers.setdefault(k, v)
    if request.is_secure:
        resp.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
    resp.headers.pop("Server", None)
    return resp


def wa_link(message: str) -> str:
    from urllib.parse import quote
    return f"https://wa.me/{C.BUSINESS['phone']}?text={quote(message)}"


@app.context_processor
def inject():
    # SITE_BASE is the folder the site lives in, e.g. "/profix-plumbing/" on GitHub Pages.
    base = "/" + os.environ.get("SITE_BASE", "/").strip("/") + "/"
    base = base.replace("//", "/")
    return {"biz": C.BUSINESS, "wa": wa_link, "asset": lambda p: "static/" + p, "base": base}


@app.route("/")
def home():
    works = []
    for w in C.WORKS:
        names = w.get("imgs") or ([w["img"]] if w.get("img") else [])
        imgs = []
        for n in names:
            n = os.path.basename(n)                 # never allow paths like ../../
            if n and os.path.isfile(os.path.join(app.static_folder, "images", "work", n)):
                imgs.append(n)
        works.append({**w, "imgs": imgs})
    return render_template(
        "index.html",
        services=C.SERVICES, tiling=C.TILING, steps=C.STEPS,
        cats=C.WORK_CATEGORIES, works=works, why=C.WHY,
        reviews=C.REVIEWS, faqs=C.FAQS, chats=C.CHATS,
    )


@app.route("/robots.txt")
def robots():
    body = "User-agent: *\nAllow: /\n"
    if C.BUSINESS.get("site_url"):
        body += f"Sitemap: {C.BUSINESS['site_url'].rstrip('/')}/sitemap.xml\n"
    return body, 200, {"Content-Type": "text/plain; charset=utf-8"}


@app.route("/sitemap.xml")
def sitemap():
    url = (C.BUSINESS.get("site_url") or request.url_root).rstrip("/") + "/"
    xml = ('<?xml version="1.0" encoding="UTF-8"?>\n'
           '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
           f"<url><loc>{url}</loc></url></urlset>\n")
    return xml, 200, {"Content-Type": "application/xml; charset=utf-8"}


@app.errorhandler(404)
@app.errorhandler(405)
def not_found(e):
    return render_template("404.html"), e.code


if __name__ == "__main__":
    # Local preview only. Never use debug=True on the live site.
    os.environ.setdefault("FORCE_HTTPS", "0")
    FORCE_HTTPS = False
    app.run(host="127.0.0.1", port=5000, debug=False)
