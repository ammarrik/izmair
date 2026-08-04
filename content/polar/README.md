# Polar product content

The site no longer hardcodes the catalogue — it loads every product from the
Polar API at request time. Each `.md` file here is the full **description** for
one Polar product: paste it into the product's description field in the Polar
dashboard (`Products → edit → Description`).

The site parses that description back into its sections, so the shape matters:

- **First paragraph** → the tagline / subtitle shown on cards and the hero of
  the product page.
- **Paragraphs after that, before the first heading** → the long description.
- **`## How it flows`** → numbered list, rendered as the step diagram.
- **`## Works with`** → bullet list, rendered as the integrations chips.
- **`## What's included`** → bullet list, rendered in the buy box.

## Metadata

Set these key–value pairs on each product (`Products → edit → Metadata`):

| Key                | Required | Example             | Notes                                                                      |
| ------------------ | -------- | ------------------- | -------------------------------------------------------------------------- |
| `slug`             | yes      | `meeting-notetaker` | URL segment; must be unique. Products without it are hidden from the site. |
| `category`         | yes      | `Sales`             | One of `Sales`, `E-commerce`, `Productivity`.                              |
| `timeSavedPerWeek` | yes      | `6+ hours`          | Shown as “Saves … a week”.                                                 |
| `featured`         | no       | `true`              | Featured on the landing page.                                              |
| `order`            | no       | `1`                 | Sort position in the catalogue (ascending). Falls back to creation date.   |

## Current products

| File                                   | slug                                | category       | timeSavedPerWeek | featured | price |
| -------------------------------------- | ----------------------------------- | -------------- | ---------------- | -------- | ----- |
| `lead-qualification-auto-responder.md` | `lead-qualification-auto-responder` | `Sales`        | `6+ hours`       | `true`   | $49   |
| `social-media-scheduler.md`            | `social-media-scheduler`            | `Productivity` | `5+ hours`       | —        | $39   |
| `abandoned-cart-recovery.md`           | `abandoned-cart-recovery`           | `E-commerce`   | `4+ hours`       | `true`   | $55   |
| `meeting-notetaker.md`                 | `meeting-notetaker`                 | `Productivity` | `4+ hours`       | `true`   | $45   |
| `business-lead-scraper.md`             | `business-lead-scraper`             | `Sales`        | `8+ hours`       | —        | $59   |

Name and price come from the Polar product itself (one-time, fixed price).
The access token needs the `products:read` scope on top of the checkout scopes.
