# Tevanza website

Next.js site: prerendered home, work and 404 pages, plus one server endpoint for the enquiry form.

```
npm install
npm run dev      # local development
npm run build    # production build
npm run preview  # run the production build locally
```

## Where to change things

- `lib/config.ts`: domain, email address, navigation links
- `lib/content.ts`: all page copy and the project list
- `public/work/`: website captures. Each project has a full-length capture (hero monitor) and a first-screen still (work page)
- `app/globals.css`: colours, type and motion tokens

## Enquiry form

The form posts to `app/api/enquiry`, which sends two emails through Zoho (`lib/mail.ts`): the enquiry to the studio inbox, and a confirmation to the visitor. If sending fails, the form offers the same message in the visitor's own mail.

It needs `ZOHO_USER` and `ZOHO_APP_PASSWORD`. Copy `.env.example` to `.env.local` for local work, and add both to the host's environment variables. Never commit the password.

Link previews use the production address Vercel provides at build time (`VERCEL_PROJECT_PRODUCTION_URL`), so redeploy after connecting a new domain. On any other host, set that variable to the domain, without `https://`.
