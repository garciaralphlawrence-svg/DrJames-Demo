# Dr. James Dental Clinic — concept site (PLAN v4, consolidated: the single source of truth)

History: v1 draft → round-1 critique → v2 → round-2 critique → v3 → round-3 critique → v4. This file replaces all earlier text.

## 1. Goal and context
- This is an unofficial, high-end **concept/pitch** site for Dr. James Dental Clinic, made by Likha Studio. It is shown privately to the owner.
  The clinic already has a Squarespace site (drjamesdentalclinic.com), and this one must feel clearly more premium.
- It must have: a demo **appointment-request** flow (no backend), studio-grade motion, and an excellent experience on phones.
- It is static, lives in `Desktop/Projects/DrJames-Site`, and is published to GitHub Pages repo `DrJames-Demo`. It is NOT linked from
  Likha Studio or the Portfolio.
- Using the clinic's name, logo, photos and taglines in a private, noindexed, clearly labelled pitch is the studio's
  standard practice and the user's business decision (Fable's ruling; not reopened). Wording: the site is **unlisted**
  (noindex, not linked anywhere), NOT private: anyone with the URL can open it. Same setup as the user's other pitch sites.

## 2. Files and tooling
- Plain HTML/CSS/JS: `index.html`, `style.css`, `app.js` (booking + UI), `anim.js` (motion only).
  Data lives in `data.js` (branches, services, hours) and is generated from `_source/facts.md` by hand by the builder.
- `assets/js/`: GSAP 3.13 + ScrollTrigger + SplitText, Lenis 1.1.13. These are self-hosted (copy from
  `../BlueRock-Site/assets/js`). CSP: `default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:;
  font-src 'self'; connect-src 'self'; frame-ancestors 'none'` as a meta tag. No inline scripts or styles.
- `assets/fonts/`: self-hosted woff2 (copy from BlueRock-Site if present, otherwise download Cormorant Garamond + Manrope latin subsets).
- `assets/img/`: WebP via `scripts/build-images.mjs` (sharp), from `_source/img/`, with a srcset at 480/960/1600 widths.
- `scripts/serve.mjs` is a static server on port 4173 (NEVER 8765). Playwright tests live in `tests/`. `package.json` should look like BlueRock-Site's.
- `_source/` is gitignored.

## 3. Facts ledger: `_source/facts.md` is the ONLY allowed source of copy
Fable writes it before the build. Every visible claim must trace to it, and it records the source URL and date (2026-12-03).
- Name, taglines, intro, 14 branches + addresses, hours (Calamba, Southwoods), phones, email, social links, Messenger.
- Service one-liners are plain definitions of what each category is, with no outcome, duration or price claims. They are marked
  "to confirm with clinic" in facts.md.
- Phones: the main line is 0927 830 6545. It appears on the official Calamba page and the Biñan listing, so it is used as "Call (main line)" for
  every branch. Calamba also shows 0961 722 0563 and (049) 503 9237 (storefront).
- NOT on site: prices, ₱, dentist names, reviews/ratings, years, stats other than "14 branches", superlatives ("best", "#1"),
  invented taglines, emojis.

## 4. Visual direction: "Clinical luxury", built on THEIR hexagon motif
- Palette is pixel-sampled by Fable and fixed in facts.md as CSS tokens: navy (wordmark), electric blue (tooth), storefront teal-slate
  (dark sections), clinical white/ivory, plus a hairline grey. No invented accents.
  Body text is navy on white. Electric blue is for large text or decoration only. Contrast is verified by test.
- Type: Cormorant Garamond for display (sentence case and italics) and Manrope for UI/body. Preload no more than 2 fonts, with font-display swap.
- Their real logo PNG, plus a white-knockout version for dark sections. The tooth mark is cropped for the favicon and the loader.
- The motif is the hexagon from their storefront banner:
  - hex-masked crops of the banner's smile/braces images
  - hex reveal transitions
  - a hex progress indicator in the booking flow
  - hairline hex chips for the region filter
- Hero line: "A Passion for designing the perfect Smile". Sub: "Complete Dental Care, Close to Home".
- Storefront photos lead the branches section. Phone-snapshot clutter is cropped tight or left out.
- Square, small buttons. Hairlines. Generous whitespace. Text over photos always gets a scrim.
- BANNED: numbered "(01) —" labels, spinning circular-text badges, drawn SVG illustrations, bubble canvases,
  % preloaders, repeated stat blocks, identical card grids, pill-tag soup, filler marquees.

## 5. Page structure
1. Top ribbon: "Concept prototype by Likha Studio — not the official Dr. James website".
2. Nav: logo, Services, Branches, My appointments, and [Book]. It hides on scroll down and shows on scroll up. On mobile, a full-screen menu.
3. Hero: split layout, with the tagline on one side and a hex cluster of their banner imagery on the other. CTAs: [Book an appointment] and [Find a branch].
4. Statement: the intro sentence (their words), revealed line by line.
5. Services: on desktop ≥1024 px, a pinned horizontal scroll of 8 panels. On mobile, a stacked list with mask reveals. Each panel has
   a serif name, a one-liner and "Request this" (prefills the service).
6. Branches: hex-chip region filter (All, Metro Manila, Cavite, Laguna, Batangas, Bulacan). Each branch has a storefront photo, address,
   hours (or "Hours not published — message the branch"), [Open in Maps], [Call (main line)] and [Request here].
   Under the filter, a visible provisional note: "Branch details taken from drjamesdentalclinic.com (Dec 2026). Please confirm
   with the branch before visiting."
7. Contact band: Messenger, phones, email, FB/IG/TikTok/YouTube.
8. Footer: concept notice, © line "Concept by Likha Studio".
9. Mobile sticky bottom bar: [Book] and [Call]. It hides while the booking sheet is open, and safe-area insets apply.

## 6. Motion (anim.js)
- Loader: **desktop only** (pointer:fine and ≥1024 px), ≤ 1.4 s, once per session. The tooth mark reveals, then a hex clip-path opens onto
  the hero. There is a 6 s safety timeout, and `?noloader=1` skips it. On touch devices there is no loader: the hero reveal itself is the intro, and content is
  readable on first paint.
- Masked line reveals on display headings (SplitText). Image hex/mask reveals and gentle parallax (desktop only).
- Magnetic buttons, desktop only. Nav hide/show. A staggered mobile menu.
- Lenis only on pointer:fine and ≥1024 px. Native scroll on touch.
- Reduced motion: everything is visible, with no loader, pin, Lenis or parallax.
- GSAP blocked or failed: the page is fully readable and booking works. Elements are only hidden by CSS when `html.js-anim` is set by anim.js
  after GSAP loads.
- Never put two `from()` animations on one element.

## 7. Appointment-request flow (app.js)
- Opens as a full-screen sheet on mobile and a right-side panel on desktop. Header ribbon: "Concept demo — requests are sent by you via Messenger".
  Triggers are any [Book]/[Request…] button and the URL hash `#book`. `?branch=<id>&service=<id>` prefill. An invalid id shows a brief
  inline note: "That branch/service link isn't recognised — please choose one."
- Steps (hex progress, Back button; hash mirrors `#book/1`…`#book/5`, so browser Back moves between steps):
  1. **Branch**: grouped by region, with a text filter. "Find nearest (optional)" uses geolocation against hard-coded coordinates, and
     a denial or error shows nothing more than a note.
  2. **Service**: the 8 services plus "Consultation / Not sure yet".
  3. **Preferred date & time**: all times use Asia/Manila (Intl), whatever the device timezone.
     - Range: today to +30 days. Slots are **30 min** long, and the last one starts 1 h before closing: a deliberate buffer so the visit can
       finish before closing. So Calamba's last start is 18:00, Southwoods' is 17:00 and the default is 17:00. The .ics lasts 30 min (the preferred slot).
     - Calamba: 10:00–19:00. Southwoods: 10:00–18:00. Other branches: a 10:00–18:00 window labelled "Suggested times — hours not
       published; the branch confirms."
     - Same-day: the earliest slot is ≥ now + 2 h. A day with no slots is disabled.
     - The calendar is a grid with arrow-key navigation, and each day carries a full-date aria-label. Slots are a radiogroup.
     - No "taken" slots, ever. Copy: "This is a preferred time. The branch confirms the final time with you."
  4. **Your details**: name (required), PH mobile (required; accepts 09XXXXXXXXX / +639XXXXXXXXX / with spaces or dashes, normalised
     to "0917 123 4567" form), email (optional, validated), notes (optional, ≤ 300 chars).
     Privacy line: "Nothing is uploaded. Your details stay on this page, even if you close and reopen this form, until you refresh and go into the message
     you copy. Copying puts them on your clipboard. They reach the clinic only when you send it yourself." There is no consent checkbox (nothing is collected).
  5. **Review**: summary with an Edit link per section. Then [Confirm request].
- **Confirmation**:
  - "Request no. DJ-XXXXXX" (random, A–Z/2–9).
  - A summary, and the prepared message in a read-only textarea.
  - Separate buttons: [Copy message] (Clipboard API; on failure it auto-selects the text and says "Press and hold to copy"),
    [Open Messenger] (official https://www.messenger.com/t/908062262608584, _blank, noopener), [Call (main line)] (tel:),
    and [Add to calendar] (.ics).
  - Copy: "Your request reaches the clinic once you send this message."
  - The **.ics** uses UTC computed from Manila (+08:00), lasts 30 min, and has CRLF line endings, a UID and a DTSTAMP. Title: "Dental appointment request — Dr. James
    (<branch>)". The location is the branch address. The description says it is a request awaiting confirmation.
- **Data**:
  - Form details live in memory only. Refreshing or closing clears them.
  - The step and prefill survive in the URL, but details do not.
  - Closing the sheet keeps the in-progress state until the page is refreshed.
- **My appointments** (nav + bottom bar menu):
  - localStorage key `djdc.requests.v1` holds only {ref, branchId, serviceId, date, time, createdAt}.
  - Next to the list: "Saved only on this device".
  - Items whose date is more than 1 day in the past are auto-removed.
  - [Reschedule] reopens step 3 with that branch's hours and updates the item.
  - [Cancel] asks for confirmation: "This removes it from this device only. It doesn't notify the clinic." There is also [Clear all].
  - Every storage call is wrapped in try/catch. If storage fails, the confirmation still works and shows "Couldn't save on this device."
- **Accessibility**:
  - The sheet is role=dialog with aria-modal. It traps focus, closes on Esc, and returns focus to its trigger when it closes.
  - Focus rings are visible.
  - Step changes are announced via aria-live, and focus moves to the step heading.
  - Errors appear inline and in a summary that receives focus.
  - Tap targets are ≥ 44 px.
  - Menu and filter use aria-expanded / aria-pressed.

## 8. Meta and SEO
- `<meta name="robots" content="noindex,nofollow">`. robots.txt **allows** crawling so the noindex is seen.
- Title "Dr. James Dental Clinic — concept by Likha Studio", a description, and an OG image (1200×630, navy with their logo).
  The favicon is the tooth mark.
- **To verify with the owner** (README checklist, not blocking the pitch): phone routing per branch, addresses, hours and map
  destinations. In the UI the phone label is "Main line".
- Maps links are Google Maps searches for "Dr. James Dental Clinic, <exact address>", labelled "Open in Maps". This is the best
  available without verified place IDs, and it is noted in the README for the owner to supply.

## 9. Performance budget (mobile first)
- Total JS ≤ 180 KB gzipped. GSAP is loaded with defer. Images are lazy below the fold, and only the hero image is preloaded.
- At 390×844 with 4× CPU throttle and Slow 4G (no loader on touch): LCP < 2.5 s, CLS < 0.05, no horizontal overflow at 360 px.

## 10. Quality gate (Playwright, Chromium + WebKit, mobile and desktop projects)
- Smoke: no console errors; 0 stuck-hidden elements after a full scroll; the desktop loader finishes within 6 s.
- Booking E2E:
  - the full flow and the confirmation
  - prefill, including an invalid prefill
  - validation and the error summary
  - past dates and the same-day cutoff, with a mocked clock and timezone set to America/New_York to prove Manila math
  - Calamba vs Southwoods last slot
  - persistence, reschedule, cancel and clear
  - storage-throws path
  - copy-fail path
  - .ics content
  - Messenger message text
  - hash Back navigation
- Keyboard-only run of the whole booking flow (Tab/arrows/Enter/Esc). axe-core scan of the page and of each step, with 0 serious/critical
  issues. Contrast is checked by axe.
- Reduced-motion run and GSAP-blocked run.
- Mobile: 360×740 and 390×844 have no overflow, the bottom bar is visible, and the sheet's actions are not covered.
- Facts lint over visible text, alt and aria-label, using word boundaries: no ₱, prices, "best", "#1", "guarantee", or dentist names.
- Screenshots at 390, 768 and 1440 for Fable's review.
- Real-device check (iPhone Safari, Android Chrome, FB in-app browser, logged-out Messenger) is a **manual step listed in the
  README** for the user. It cannot be automated here.

## 11. Out of scope
A real backend, payments, SMS, an admin page, and dentist profiles.
