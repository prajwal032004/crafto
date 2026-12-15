# Tevanza

**The tech that moves your business ahead.**

The website of Tevanza, a founder-led digital studio run by co-founders Prajwal A B and Pratik G.

Live site: https://tevanza-portfolio.vercel.app

> **Personal use only.** Copyright © 2026 Tevanza. All rights reserved. You may view this code and run it on your own device for personal reference. Commercial use, republishing and redistribution need written permission. See [LICENSE](LICENSE).

## What's here

- **Home:** the studio, its founders, its process and an enquiry form
- **Services:** what we do, what's included, how a project runs and common questions (`lib/services.ts`)
- **Work:** the websites we have built
- **Templates:** concept websites by industry, each on its own page (`lib/templates/`)
- **Terms & Policy:** client Terms of Service (`lib/clientTerms.ts`), website terms and privacy policy (`lib/legal.ts`)
- **404:** a custom page for broken links

Built with Next.js, React, TypeScript, Tailwind CSS, GSAP, Framer Motion and Lenis. Pages are prerendered. One server endpoint handles the enquiry form.

## Run it

```
npm install
npm run dev      # local development
npm run build    # production build
npm run preview  # run the production build locally
```

## Where to change things

- `lib/config.ts`: studio name, email address, navigation links
- `lib/content.ts`: all page copy, the project list and the thank-you email text
- `lib/thankYouEmail.ts`: design of the thank-you email
- `lib/templates/list.ts`: template names and categories
- `lib/templates/*.ts`: the templates themselves. `kit.ts` has the building blocks, `motifs.ts` the drawings
- `app/templates/[slug]/`: template fonts and styles. `components/TemplateMotion.tsx` holds the GSAP animation
- `public/templates-preview/`: one full-page preview for each template. Retake it when a design changes
- `public/work/`: website captures. Each project has a full-length capture (home page monitor) and a first-screen still (work page)
- `public/founders/`: founder photos
- `components/ContextMenu.tsx`: the site's own right-click menu
- `app/globals.css`: colours, type and motion

## Enquiry form

The form posts to `app/api/enquiry`, which sends two emails through Zoho (`lib/mail.ts`): the enquiry to the studio inbox, and a thank-you to the visitor. If sending fails, the form offers the same message in the visitor's own mail.

| Variable | Value |
|---|---|
| `ZOHO_USER` | The Zoho address that sends the email |
| `ZOHO_APP_PASSWORD` | A Zoho app password |

Copy `.env.example` to `.env.local` for local work, and add both variables in Vercel. Never commit the password. Redeploy after changing either one.

## Link previews

Previews use the production address Vercel provides at build time (`VERCEL_PROJECT_PRODUCTION_URL`), so redeploy after connecting a new domain. On any other host, set that variable to the domain, without `https://`.

## Contact

tevanza@zohomail.in
