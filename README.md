# Tevanza website

Static Next.js site: home, work and 404 pages.

```
npm install
npm run dev      # local development
npm run build    # static export to /out
npm run preview  # serve /out locally
```

## Where to change things

- `lib/config.ts`: domain, email address, navigation links
- `lib/content.ts`: all page copy and the project list
- `public/work/`: website captures. Each project has a full-length capture (hero monitor) and a first-screen still (work page)
- `app/globals.css`: colours, type and motion tokens

The enquiry form has no backend. It writes an email and opens it in the visitor's own mail.

Set `site.url` in `lib/config.ts` to the real domain before launch; link previews depend on it.
