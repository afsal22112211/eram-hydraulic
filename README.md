# Eram Hydraulics website

Next.js website with its own admin panel. Text, pictures, menus, SEO and enquiries are all managed at `/admin`.

## Run it on a computer

```bash
npm install
npm run admin        # creates the "admin" user and prints a password
npm run dev          # http://localhost:3000 and http://localhost:3000/admin
```

Lost the password? Run `npm run admin` again on the server to get a new one. `npm run admin -- sara` adds a second user called sara.

## Put it online

The site keeps its database and uploaded pictures in the `data` folder, so it needs a server with a permanent disk: a VPS, or a host with a persistent volume. **Serverless hosts such as Vercel or Netlify, and plain shared hosting without Node.js, will not work** because they do not keep that folder.

```bash
npm ci && npm run build && npm start     # port 3000; use pm2 or systemd to keep it running
```

Put nginx or Caddy with HTTPS in front. For nginx:

```nginx
client_max_body_size 16m;
location / {
  proxy_pass http://127.0.0.1:3000;
  proxy_set_header Host $host;
  proxy_set_header X-Forwarded-Host $host;
  proxy_set_header X-Forwarded-Proto $scheme;
  proxy_set_header X-Forwarded-For $remote_addr;
}
```

Do not expose port 3000 to the internet: login and form limits rely on the address the proxy passes on.

After going live:

1. Admin > SEO and analytics: check the website address, then add the Search Console code.
2. Submit `/sitemap.xml` in Google Search Console.
3. To get enquiries by email, fill in the SMTP settings (see `.env.example`). Without them, enquiries only appear in the admin panel.

## Back up

Copy the whole `data` folder (stop the site first, or use `sqlite3 data/site.db ".backup copy.db"`). It is not in git. `seed` holds the original content and is only used when `data` is empty.

## Where things are

| Path | What |
| --- | --- |
| `lib/schema.ts` | Every editable field. Add one here and it appears in the admin panel. |
| `app/(site)` | Public pages |
| `app/(admin)` | Admin panel |
| `lib/actions.ts`, `lib/auth.ts` | Saving, sign-in and sessions |
| `lib/seo.ts`, `app/sitemap.ts`, `app/robots.ts` | SEO |
| `next.config.ts`, `proxy.ts` | Redirects from the old site, security headers |

Credits: stock photos from Pexels and Unsplash. Fonts: DM Sans and Cormorant Garamond (SIL OFL). Icons: Lucide (ISC). Globe: D3 (ISC), Natural Earth.
