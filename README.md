# Lucknow Travel

Responsive taxi and car rental website for Hazratganj, Lucknow. All vehicle categories, routes and service offerings are illustrative until verified by the operator. The site does not invent a phone number, price, ratings or confirmed availability.

## Run locally

Requires Node.js 20 or later. There are no external npm dependencies.

```sh
npm test
export ADMIN_PASSWORD="$(openssl rand -hex 24)"
echo "$ADMIN_PASSWORD" # store securely; do not commit this value
npm start
```

Open http://127.0.0.1:8080/ and http://127.0.0.1:8080/admin.html. The admin login uses the configured password. Set a persistent unique password via your process manager for production.

## Configure before launch

- Set verified phone and international WhatsApp number in config.js (digits with country code).
- Place generated image assets in assets/ as hero.webp, sedan.webp, mpv.webp, premium.webp, suv.webp, tempo.webp, van.webp. Existing SVG illustrations act as fallbacks. The generated photos are illustrative, not verified photos of the operator's fleet.
- Use Node server behind an HTTPS reverse proxy; set SECURE_COOKIES=1 and configure PORT if necessary.
- Protect data/ (private enquiry records), back it up, and use a single Node process; the file-based store is not a multi-instance database.
- Review privacy policy, retention, actual service offerings, and pricing with the operator.

## Features

Home, fleet, local taxi, outstation, airport, one-way, tour packages, corporate, gallery, about, contact, privacy. Booking form supports four trip types, vehicle selection, future pickup validation, return date for round trips, enquiry persistence and optional WhatsApp handoff. Admin panel supports login, counts, listing, status filtering and status changes.

## Scope

This is a starter web application, not a deployed or audited production service. No online payment, driver dispatch, fleet CMS, customer account system or realtime availability. Admin enquiries require the Node server; static preview alone cannot save records.
