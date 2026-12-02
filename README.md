# Lucknow Travel — Next.js

Next.js 16 App Router, React 19, responsive cinematic landing page and native route handlers.

## Local development

Requires Node.js 20.9+ (Node.js 22 recommended).

```bash
npm install
cp .env.example .env.local
# Set ADMIN_PASSWORD to a unique random password of at least 16 characters.
# Set NEXT_PUBLIC_WHATSAPP only to the verified international number.
npm run dev
```

Website: http://localhost:3000
Admin: http://localhost:3000/admin
Health: http://localhost:3000/api/health

```bash
npm test
npm run build
npm start
```

## Migration
All 12 public routes and admin are now React pages. Old .html URLs redirect to the equivalent routes. The original data/enquiries.json format and enquiry API endpoints remain compatible. Existing sessions need a fresh login after restart. Back up data/ before deployment. Use a single Node process with a persistent writable data directory; file storage and in-memory sessions are not suitable for horizontally scaled/serverless hosting.

## Images and business verification
Place the generated hero.webp, sedan.webp, mpv.webp, premium.webp, suv.webp, tempo.webp and van.webp in public/assets/. Included SVG illustrations are fallback assets. All artwork, vehicle options, service descriptions and routes are illustrative, not verified fleet inventory. No fabricated fares, reviews or contact details. Set the verified WhatsApp number before launch and rebuild after changing public environment variables.

## Deployment
Use HTTPS reverse proxy and set SECURE_COOKIES=1 in production. Set TRUST_PROXY=1 only behind a proxy configured to overwrite forwarded IP headers. Protect and back up data/. Configure privacy retention with the operator before public launch. Admin password must never be committed.

## Scope
Native Next.js enquiry workflow and operator status dashboard. Full fleet CMS, driver dispatch, payments and pricing management are not implemented. Production build, browser testing and deployment must be verified before launch.

## Selected black-and-gold landing design
The landing page uses independently coded React navigation, SVG logo/icons, serif typography, CSS gradients, glass booking panel, two-step enquiry form and an illustrative photographic scene. The photo contains no interface elements. A low-resolution photographic SVG preview is committed. For full quality, extract the supplied luxury hero assets ZIP into the project root, so the file is public/assets/luxury-hero.webp. Set NEXT_PUBLIC_PHONE and NEXT_PUBLIC_WHATSAPP to verified business numbers and rebuild. Reference mockup customer ratings, service years and support hours are not treated as verified facts; the feature strip uses neutral copy instead. Browser comparison and end-to-end testing remain necessary.

## High-resolution assets and interior pages
Extract the supplied lucknow-travels-4k-assets.zip into the repository root. It contains public/assets/luxury-hero.webp, hero.webp and six vehicle WebP files. The hero files are upscaled to 3840x2160; vehicle files are upscaled to 3840x3240. The app no longer stretches tiny preview images as full-screen fallbacks. Until assets are installed, missing photographs display a placeholder or the hero's CSS background. Fleet filters, vehicle detail routes, gallery filters and lightbox, local/outstation/airport/one-way/corporate/tour layouts, contact booking and FAQ sections are implemented. Verify the production build and browser interactions before deployment.

## Approved daytime green and cream theme
The current landing page uses a forest-green navbar, ivory booking card, copper buttons and a daytime SUV photograph. Extract lucknow-heritage-4k-assets.zip at the repository root to install public/assets/heritage-day.webp (3840x2160 upscaled) and the matching vehicle images. The layout, logo, decorative architecture outline, icons, text, stats strip and form are rendered in React, SVG and CSS, not baked into a screenshot. All public inner pages share the new palette. Business ratings, years of service and phone numbers require operator verification. Existing enquiry API and admin data are unchanged.

## Direct WhatsApp enquiries (current public flow)
Car rental and ticket forms prepare a formatted enquiry and open https://wa.me/919415003747 without an API request. The customer must press Send in WhatsApp. Set NEXT_PUBLIC_WHATSAPP to the correct active business WhatsApp number if different; the visiting-card primary number is the default. Public form submissions are no longer saved automatically to the local enquiries store. Existing admin records and APIs are retained. No ticket is issued or reservation confirmed automatically.
