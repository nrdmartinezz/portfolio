# Nate Martinez portfolio

Static site built with [Astro](https://astro.build). The home page keeps the existing layout. Blog posts are MDX files in `src/content/posts/`.

```bash
npm run dev
npm run build
npm run preview
npm run verify
npm run format
npm run new:entry -- "Post title"
```

`npm run verify` rebuilds design tokens, then runs `astro check` and `prettier --check`. A push to `master` runs that check, builds, and deploys the live Firebase Hosting site and the contact function.

`site` in `astro.config.mjs` and `url` in `src/config/site.ts` must stay the same production origin. Firebase Hosting serves `dist/` for project `portfolio-dd896`. The contact form posts to `/api/contact/`, which Hosting rewrites to the `contact` function in `us-west1`.

The contact function reads `RESEND_API_KEY` from Secret Manager. Keep that value in `.env.dev` or `functions/.secret.local` for local use, and never commit it. `webnrd.me` is verified in Resend, so mail sends from `hello@webnrd.me` to `nrd.martinezz@gmail.com`, with reply-to set to the visitor.

Accepted inquiries are also recorded in HubSpot portal `248184602`, form `1896e267-76c7-467e-9a3a-99b8b8d68b63`, through `api-na2.hsforms.com`. The function sends `full_name`, `email`, `phone` (when present), `interested_in`, `city`, and `message`. HubSpot’s own reCAPTCHA stays off on that form. The site form uses invisible reCAPTCHA v3. Put the public site key in `recaptchaSiteKey` in `src/config/site.ts` before the next deploy. A blank key rejects every submission. The function reads `RECAPTCHA_SECRET_KEY` from Secret Manager. Set that secret with `firebase functions:secrets:set RECAPTCHA_SECRET_KEY` before the next functions deploy. The function deploy fails if the secret does not exist yet. A submission is accepted only when Google reports success, the action is `contact`, and the score is at least 0.5.
