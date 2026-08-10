#!/usr/bin/env python3
"""Build the 5 custom Gumroad product pages.

Reads the design system (style block, logo PNG data URI) from landing.html so
the product pages stay byte-identical with the profile page, merges it with
per-product content from product-content.json, and writes one HTML file per
product to the project root.
"""
import html
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
LANDING = ROOT / "landing.html"
CONTENT = ROOT / "tools" / "product-content.json"
OUTDIR = ROOT


def esc(text):
    return html.escape(text, quote=False)


def extract_style(landing):
    m = re.search(r"<style>(.*?)</style>", landing, re.S)
    if not m:
        sys.exit("landing.html: <style> block not found")
    return m.group(1)


def extract_logo(landing):
    m = re.search(r'src="(data:image/png;base64,[^"]+)"', landing)
    if not m:
        sys.exit("landing.html: logo data URI not found")
    return m.group(1)


ARROW_SVG = (
    '<svg viewBox="0 0 16 16" fill="none" width="16" height="16" aria-hidden="true">'
    '<path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" stroke-width="1.5" '
    'stroke-linecap="round" stroke-linejoin="round"/></svg>'
)
CHECK_SVG = (
    '<svg viewBox="0 0 14 14" fill="none" width="14" height="14" aria-hidden="true">'
    '<path d="M2.5 7.5 5.5 10.5 11.5 4" stroke="currentColor" stroke-width="1.75" '
    'stroke-linecap="round" stroke-linejoin="round"/></svg>'
)
STAR_PATH = (
    "M10 1.6l2.45 4.97 5.49.8-3.97 3.87.94 5.46L10 14.2l-4.91 2.58.94-5.46"
    "L2.06 7.37l5.49-.8z"
)
STAR_XS = [0.0, 20.5, 41.0, 61.5, 82.0]

STARS_SVG = """\
<span class="stars" aria-hidden="true">
  <svg viewBox="0 0 100 20" width="100" height="20">
    {outlines}
  </svg>
  <span class="stars-fill" style="width:0%">
    <svg viewBox="0 0 100 20" width="100" height="20">
      {filled}
    </svg>
  </span>
</span>""".format(
    outlines="".join(
        f'<path class="star" d="{STAR_PATH}" transform="translate({x} 0)"/>'
        for x in STAR_XS
    ),
    filled="".join(
        f'<path class="star" d="{STAR_PATH}" transform="translate({x} 0)"/>'
        for x in STAR_XS
    ),
)

HEX_BADGE = """\
<span class="hex-badge" aria-hidden="true">
  <svg viewBox="0 0 40 44">
    <path class="wall{_honey}" d="M20 1.5 37.5 11.75v20.5L20 42.5 2.5 32.25v-20.5L20 1.5Z" stroke-width="1.5"/>
  </svg>
  <span class="label{_honey}">{_num}</span>
</span>"""

PRODUCT_CSS = """
      /* ------------------------------------------------------------------
     Product page (custom landing pages)
     ------------------------------------------------------------------ */

      .product-page {
        padding-top: 2.5rem;
      }
      @media (min-width: 640px) {
        .product-page {
          padding-top: 3rem;
        }
      }

      .breadcrumb {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.5rem;
        font-family: var(--font-mono);
        font-size: 0.6875rem;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        color: var(--ink-faint);
      }
      .breadcrumb a {
        color: var(--ink-soft);
        text-decoration: none;
        transition: color 0.15s;
      }
      .breadcrumb a:hover {
        color: var(--honey-ink);
      }
      .breadcrumb-sep {
        color: var(--line-strong);
      }

      .product-head h1 {
        margin-top: 1.25rem;
        font-size: 2rem;
        line-height: 1.05;
        letter-spacing: -0.03em;
        color: var(--ink);
      }
      @media (min-width: 640px) {
        .product-head h1 {
          font-size: 2.75rem;
        }
      }
      .product-tagline {
        margin-top: 1.25rem;
        max-width: 40rem;
        font-size: 1.0625rem;
        line-height: 1.6;
        color: var(--ink-soft);
      }
      .product-narrative {
        margin-top: 1.25rem;
        max-width: 40rem;
        font-size: 0.9375rem;
        line-height: 1.7;
        color: var(--ink-soft);
      }
      .product-narrative + .product-narrative {
        margin-top: 1rem;
      }
      .product-closer {
        margin-top: 1.5rem;
        font-weight: 600;
        color: var(--ink);
      }

      .ratings {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.625rem 0.75rem;
        margin-top: 1.75rem;
      }
      .stars {
        position: relative;
        display: inline-block;
        width: 6.25rem;
        height: 1.25rem;
        flex-shrink: 0;
      }
      .stars svg {
        display: block;
        width: 6.25rem;
        height: 1.25rem;
      }
      .stars .star {
        fill: none;
        stroke: var(--line-strong);
        stroke-width: 1.5;
      }
      .stars-fill {
        position: absolute;
        inset: 0 auto 0 0;
        overflow: hidden;
      }
      .stars-fill svg {
        position: absolute;
        top: 0;
        left: 0;
      }
      .stars-fill .star {
        fill: var(--honey);
        stroke: var(--honey);
      }
      .ratings-text {
        font-size: 0.875rem;
        color: var(--ink-soft);
      }

      .product-grid {
        display: grid;
        gap: 3rem;
        margin-top: 2.75rem;
      }
      @media (min-width: 1024px) {
        .product-grid {
          grid-template-columns: minmax(0, 1fr) 20rem;
          gap: 4rem;
          align-items: start;
        }
        .product-aside {
          position: sticky;
          top: 5.5rem;
        }
      }

      .product-section {
        margin-top: 4rem;
      }
      .product-section-head {
        display: flex;
        flex-wrap: wrap;
        align-items: baseline;
        justify-content: space-between;
        gap: 0.75rem 1.5rem;
        border-bottom: 1px solid var(--line);
        padding-bottom: 1rem;
      }
      .product-section-head h2 {
        font-size: 1.375rem;
      }
      .product-section-head .section-action {
        font-family: var(--font-mono);
        font-size: 0.6875rem;
        letter-spacing: 0.12em;
        text-transform: uppercase;
      }

      .steps-panel {
        margin-top: 1.5rem;
        padding: 2.5rem 1.5rem;
      }
      @media (min-width: 640px) {
        .steps-panel {
          padding: 3rem;
        }
      }
      .product-steps {
        margin-top: 2.5rem;
      }
      .product-steps .step p {
        margin-top: 1rem;
        font-size: 0.8125rem;
        line-height: 1.55;
        color: var(--ink-soft);
      }
      @media (min-width: 1024px) {
        .product-steps {
          grid-template-columns: repeat(5, 1fr);
          gap: 1.25rem;
        }
        .product-steps .step-rail {
          right: -1.25rem;
        }
      }

      .works-list {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
        margin-top: 1.5rem;
      }
      .works-list .chip {
        gap: 0.5rem;
      }
      .chip-dot {
        width: 0.4375rem;
        height: 0.4375rem;
        border-radius: 999px;
        background: var(--honey);
      }

      .buy-box {
        border: 1px solid var(--line);
        border-radius: 1rem;
        background: var(--surface);
        box-shadow: var(--shadow-raised);
        padding: 1.5rem;
      }
      .buy-price {
        display: flex;
        align-items: baseline;
        gap: 0.625rem;
      }
      .buy-price .price {
        font-family: var(--font-display);
        font-size: 1.75rem;
        font-weight: 600;
        letter-spacing: -0.02em;
        color: var(--ink);
      }
      .buy-cadence {
        font-size: 0.8125rem;
        color: var(--ink-faint);
      }
      .buy-btn {
        width: 100%;
        margin-top: 1.25rem;
      }
      .buy-note {
        margin-top: 0.875rem;
        text-align: center;
        font-size: 0.75rem;
        color: var(--ink-faint);
      }
      .buy-library {
        margin-top: 0.875rem;
        text-align: center;
        font-size: 0.8125rem;
        color: var(--ink-soft);
      }
      .buy-library a {
        color: var(--honey-ink);
        text-decoration: underline;
        text-decoration-color: var(--line-strong);
        text-underline-offset: 3px;
        transition: text-decoration-color 0.15s;
      }
      .buy-library a:hover {
        text-decoration-color: var(--honey-ink);
      }
      .buy-includes {
        margin-top: 1.5rem;
        border-top: 1px solid var(--line);
        padding-top: 1.25rem;
      }
      .buy-includes h2 {
        color: var(--ink-faint);
      }
      .buy-includes ul {
        margin-top: 0.875rem;
        display: flex;
        flex-direction: column;
        gap: 0.625rem;
      }
      .buy-includes li {
        display: flex;
        align-items: flex-start;
        gap: 0.5rem;
        font-size: 0.8125rem;
        line-height: 1.5;
        color: var(--ink-soft);
      }
      .buy-includes li svg {
        flex-shrink: 0;
        margin-top: 0.1875rem;
        color: var(--honey-ink);
      }
      .support-note {
        margin-top: 1.25rem;
        font-size: 0.75rem;
        line-height: 1.625;
        color: var(--ink-faint);
      }
      .support-note a {
        color: var(--honey-ink);
        text-decoration: underline;
        text-underline-offset: 3px;
      }

      .related-grid {
        display: grid;
        gap: 1.25rem;
        margin-top: 1.5rem;
      }
      @media (min-width: 640px) {
        .related-grid {
          grid-template-columns: repeat(2, 1fr);
        }
      }
      @media (min-width: 1024px) {
        .related-grid {
          grid-template-columns: repeat(3, 1fr);
        }
      }
"""

REVEAL_JS = """\
        /* ---------- mount reveals ---------- */
        var revealEls = document.querySelectorAll("[data-reveal]");
        if (revealEls.length) {
          var reduced = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
          ).matches;
          if (reduced) {
            revealEls.forEach(function (el) {
              el.dataset.revealed = "true";
            });
          } else if ("IntersectionObserver" in window) {
            var observer = new IntersectionObserver(
              function (entries) {
                for (var i = 0; i < entries.length; i++) {
                  var entry = entries[i];
                  if (!entry.isIntersecting) continue;
                  entry.target.dataset.revealed = "true";
                  observer.unobserve(entry.target);
                }
              },
              { rootMargin: "0px 0px -8% 0px" }
            );
            revealEls.forEach(function (el) {
              observer.observe(el);
            });
          }
        }

        /* ---------- ratings: fill stars when Gumroad interpolated a real
        average. If there are no reviews the interpolator leaves the fields
        untouched, so the fallback copy stays put. ---------- */
        var ratingEl = document.querySelector(
          '[data-gumroad-field="rating"]'
        );
        var countEl = document.querySelector(
          '[data-gumroad-field="review-count"]'
        );
        var fillEl = document.querySelector(".stars-fill");
        if (ratingEl && countEl && fillEl) {
          var rating = parseFloat(ratingEl.textContent);
          if (!isNaN(rating)) {
            fillEl.style.width =
              (Math.min(rating, 5) / 5) * 100 + "%";
            countEl.textContent =
              "(" + countEl.textContent + " ratings)";
          }
        }
"""

HEADER = """\
    <header class="site-header">
      <div class="container">
        <a class="brand" href="https://izmair.gumroad.com/">
          <img
            class="izmair-logo"
            src="{logo}"
            width="18"
            height="18"
            alt=""
            aria-hidden="true"
          />
          <span class="brand-name">izmair<span class="brand-dot">.</span></span>
        </a>
        <div class="header-right">
          <nav class="main-nav" aria-label="Main">
            <a class="nav-link" href="https://izmair.gumroad.com/#catalog">Catalogue</a>
            <a class="nav-link contact" href="https://izmair.gumroad.com/#contact">Contact</a>
          </nav>
          <a class="btn btn-primary btn-sm" href="https://izmair.gumroad.com/#catalog">Browse</a>
        </div>
      </div>
    </header>
"""

FOOTER = """\
    <footer class="site-footer">
      <div class="container footer-grid">
        <div>
          <div class="footer-brand">
            <img
              class="izmair-logo"
              src="{logo}"
              width="18"
              height="18"
              alt=""
              aria-hidden="true"
            />
            <span class="footer-brand-name">izmair<span class="brand-dot">.</span></span>
          </div>
          <p class="footer-blurb">
            n8n workflows you import, connect, and run on your own instance —
            each with a written setup guide and thirty days of support.
          </p>
        </div>

        <nav class="footer-col" aria-label="Catalogue">
          <h2 class="label">Catalogue</h2>
          <ul>
            <li><a href="https://izmair.gumroad.com/#catalog">All automations</a></li>
            <li><a href="https://izmair.gumroad.com/#catalog">Sales</a></li>
            <li><a href="https://izmair.gumroad.com/#catalog">Productivity</a></li>
            <li><a href="https://izmair.gumroad.com/library">Your library</a></li>
          </ul>
        </nav>

        <div class="footer-col">
          <h2 class="label">Get in touch</h2>
          <ul>
            <li><a href="https://izmair.gumroad.com/#contact">Contact us</a></li>
            <li><a href="mailto:ammariqbal043@gmail.com">Commission a custom build</a></li>
          </ul>
        </div>
      </div>

      <div class="container footer-bottom">
        <p class="nums">&copy; 2026 izmair</p>
        <p>Built with n8n. Runs on your instance, not ours.</p>
      </div>
    </footer>
"""


def step_item(index, text, total):
    honey = " honey" if index == total else ""
    badge = HEX_BADGE.format(_honey=honey, _num=str(index))
    rail = '<span class="step-rail" aria-hidden="true"></span>\n' if index < total else ""
    return (
        f'      <li class="step">\n        {rail}'
        f"        {badge}\n        <p>{esc(text)}</p>\n      </li>"
    )


def card_markup(product):
    return f"""\
          <a class="card" href="https://izmair.gumroad.com/l/{product['permalink']}">
            <div class="top">
              <span class="chip">{esc(product['category'])}</span>
              <span class="price nums">{esc(product['price_fallback'])}</span>
            </div>
            <h3>{esc(product['name'])}</h3>
            <p class="tagline">{esc(product['tagline'])}</p>
            <div class="foot">
              <span class="view">
                View
                {ARROW_SVG}
              </span>
            </div>
          </a>"""


def build_page(product, related, logo, style):
    steps = "\n".join(
        step_item(i, text, len(product["steps"]))
        for i, text in enumerate(product["steps"], start=1)
    )
    narrative = "\n".join(
        f'      <p class="product-narrative">{esc(p)}</p>' for p in product["narrative"]
    )
    works = "\n".join(
        f'        <li class="chip"><span class="chip-dot" aria-hidden="true"></span>{esc(w)}</li>'
        for w in product["works_with"]
    )
    includes = "\n".join(
        f"          <li>{CHECK_SVG}{esc(item)}</li>" for item in product["includes"]
    )
    related_cards = "\n".join(card_markup(rel) for rel in related)

    return f"""\
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>{esc(product['name'])} — izmair</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,200..800&family=IBM+Plex+Mono:wght@400;500&family=Instrument+Sans:ital,wght@0,400..700;1,400..700&display=swap"
      rel="stylesheet"
    />
    <style>
{style}
{PRODUCT_CSS}
    </style>
  </head>
  <body>
{HEADER.format(logo=logo)}

    <main class="product-page container">
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <a href="https://izmair.gumroad.com/#catalog">Catalogue</a>
        <span class="breadcrumb-sep" aria-hidden="true">/</span>
        <span>{esc(product['category'])}</span>
      </nav>

      <div class="product-grid">
        <div class="product-main">
          <div class="product-head" data-reveal>
            <h1 data-gumroad-field="name">{esc(product['name'])}</h1>
            <p class="product-tagline">{esc(product['tagline'])}</p>
            <div class="ratings">
              {STARS_SVG}
              <p class="ratings-text">
                <span data-gumroad-field="rating">No reviews yet</span>
                <span data-gumroad-field="review-count" class="ratings-count"></span>
              </p>
            </div>
          </div>

          <div class="product-narrative-wrap" data-reveal>
{narrative}
            <p class="product-closer">{esc(product['closer'])}</p>
          </div>

          <section class="product-section" data-reveal>
            <div class="steps-panel">
              <span class="honeycomb comb-line comb-steps" aria-hidden="true"></span>
              <div class="inner">
                <p class="eyebrow label">The workflow</p>
                <h2>How it flows</h2>
                <ol class="steps-list product-steps">
{steps}
                </ol>
              </div>
            </div>
          </section>

          <section class="product-section" data-reveal>
            <div class="product-section-head">
              <h2>Works with</h2>
            </div>
            <ul class="works-list">
{works}
            </ul>
          </section>
        </div>

        <aside class="product-aside">
          <div class="buy-box" data-reveal>
            <div class="buy-price">
              <span class="price nums" data-gumroad-field="price">{esc(product['price_fallback'])}</span>
              <span class="buy-cadence">{esc(product['cadence'])}</span>
            </div>
            <a
              class="btn btn-primary btn-lg buy-btn"
              data-gumroad-action="buy"
              href="https://izmair.gumroad.com/l/{product['permalink']}?wanted=true"
            >
              Buy and download
              {ARROW_SVG}
            </a>
            <p class="buy-note">Instant download · 30 days of support</p>
            <p class="buy-library">
              Already purchased?
              <a href="https://izmair.gumroad.com/library">Open your library</a>
            </p>
            <div class="buy-includes">
              <h2 class="label">What's included</h2>
              <ul>
{includes}
              </ul>
            </div>
          </div>
          <p class="support-note">
            Runs on your own n8n instance — cloud or self-hosted — with
            white-label rights: put your name on it and bill it to clients.
            <a href="mailto:ammariqbal043@gmail.com">Ask us anything</a> before
            you buy.
          </p>
        </aside>
      </div>

      <section class="product-section" data-reveal>
        <div class="product-section-head">
          <h2>You might also need</h2>
          <a class="section-action" href="https://izmair.gumroad.com/#catalog">
            Full catalogue
            {ARROW_SVG}
          </a>
        </div>
        <div class="related-grid">
{related_cards}
        </div>
      </section>
    </main>

{FOOTER.format(logo=logo)}

    <script>
      (function () {{
        "use strict";
{REVEAL_JS}
      }})();
    </script>
  </body>
</html>
"""


def main():
    landing = LANDING.read_text()
    style = extract_style(landing)
    logo = extract_logo(landing)
    content = json.loads(CONTENT.read_text())
    by_permalink = {p["permalink"]: p for p in content.values()}

    for slug, product in content.items():
        related = [by_permalink[rel_slug] for rel_slug in product["related"]]
        page = build_page(product, related, logo, style)
        out = OUTDIR / product["file"]
        out.write_text(page)
        print(f"wrote {out.relative_to(ROOT)} ({len(page)} bytes)")


if __name__ == "__main__":
    main()
