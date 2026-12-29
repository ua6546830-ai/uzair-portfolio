# Uzair Ahmad's portfolio

Plain HTML, CSS and a little JavaScript, built by one small Node script. No framework, no `npm install`.

## Change the words

Everything you read on the site is in **`content/site.json`**. The home page, search data and the chat all use it, so one edit changes them all. The CV has its own file, **`content/cv.json`**, which makes both the first page of the site and the PDF. The page with the work, services and order form is at `/portfolio`.

| To change | Edit |
|---|---|
| Email, phone, WhatsApp, social links | `person` |
| Headline, first lines and the glass slide with your four courses | `hero` |
| The three facts under the first screen | `proof` |
| Nigahban and AMR-Shield PK | `featured` |
| The other builds | `more.items` |
| Services and the five steps | `services` |
| Jobs | `experience.items` (current first, then newest end date) |
| Degrees, certificates, tools | `training` |
| Strengths and their proof | `skills` |
| Questions and answers | `faq` |
| The "Expectations?" prescription | `wants` |
| Contact section, and how a WhatsApp message to you begins | `contact` |
| Name and greeting of the chat | `ask` |
| "Keep scrolling" buttons | `cue` |
| Order builder, contact form, rating, privacy page | `order`, `form`, `rate`, `privacy` |
| Everything on the CV, web page and PDF | `content/cv.json` |

Each job has its own page at `/work/NAME`. Its title, story and drawings are in **`content/cases.json`**. The two tools' pages come from `featured`. The PharmEvo page uses only what the CV already says: no brand, artwork or figures. Add more only once you know your internship agreement allows it. This repository may be public, so never put unpublished company work in it.

The short lines on the home page are the `short` fields. The mascot's lines and poses are in `guide`.

Never type a count such as "11 builds". Write `{builds}`, `{health}` or `{More}` and the script counts the projects.

**Blank on purpose.** Fill these in and they appear. While they are empty, nothing shows.

- `person.availableFrom`: when you can start
- `person.relocation`: relocation or remote work abroad
- `training.degrees[0].cgpa`: final CGPA
- `services.startHere`: first step, who owns the code, support after handover

**Stages.** Every build is a `Concept`, `Demo`, `Prototype` or `In use`. The build stops if a stage is spelled differently. Use `In use` only when someone outside your team uses it.

## Preview

```bash
npm run dev      # http://localhost:4173, rebuilds when you save
npm run build    # writes dist/
```

Needs Node 18 or newer.

## Refresh the PDF CV and share picture

Do this after changing `content/cv.json`, your headline or your contact details. If you add words to the CV, check that the PDF still fits its two pages:

```bash
npm i -D playwright && npx playwright install chromium   # once
npm run print
```

It writes `public/uzair-ahmad-resume.pdf`, `public/og.jpg` (the picture shown when someone shares the link) and the `light-` pictures.

## How it goes live

The address is **uzair-portfolio-murex.vercel.app**. Vercel publishes it from the public repository `ua6546830-ai/uzair-portfolio`: every push to its `main` branch is live about a minute later. `vercel.json` holds the settings, so there is nothing to set on Vercel.

`ua6546830-ai/uzair-ahmad-portfolio` is a private copy of the same files. It publishes nothing. Make changes in `uzair-portfolio`.

**To go back one version:** open the project on vercel.com, then **Deployments**, choose the earlier one, open its menu and press **Instant Rollback**.

**If the address ever changes:** put the new one in `site.url` in `content/site.json` and run `npm run print`, so the PDF shows the right address.

## Files

| File | What it does |
|---|---|
| `content/site.json` | All the words, except the job pages |
| `content/cases.json` | The page for each job |
| `content/handwriting.json` | The handwriting under the glass cross |
| `src/tokens.css` | Colours, fonts, sizes, spacing, glass and timing, each set once |
| `src/site.css`, `src/home.css`, `src/case.css` | Layout: shared parts, the portfolio page, the job and tool pages |
| `scripts/cv.mjs`, `src/cv.css`, `src/cv.js` | The CV: its web page, its paper layout, and "What are you hiring for?". A link such as `/?for=brand` (or `digital`, `hospital`, `quality`) opens with that choice made |
| `src/print.css` | The site on paper |
| `src/motion.css` | Everything that moves. It switches off for people who ask their device for less motion |
| `src/main.js` | The phone menu, the bottom bar, the strengths keys and the highlights that follow you. The page works without it |
| `src/guide.js`, `src/mascot.js`, `scripts/rig.mjs` | The living mascot: where he stands, how he moves, and his joints. He is your own drawing, bent and blinked in the browser |
| `src/chat.js`, `scripts/knowledge.mjs` | The chat. It searches this site's own words in the browser and sends nothing anywhere. `knowledge.mjs` turns the words above into its notes, so it updates with them |
| `public/img/turn-*.webp` | The 3D pieces: 24 pictures in a row, turned by scrolling |
| `src/end.js`, `api/message.js` | The order builder, the contact form, the rating and Share. The function emails the form and the rating to the owner once `RESEND_API_KEY` is set on Vercel. Until then the page hands the same words to WhatsApp or email |
| `src/move.js` | Runs first on every page. Remembers the Motion button, and makes the scroll scenes work in browsers that lack scroll-driven animations |
| `content/writing/*.md`, `scripts/writing.mjs`, `src/writing.css` | Articles at `/writing`. Add a file with the same first lines and it gets a page, a place in the list, the sitemap, `llms.txt` and article data for search engines |
| `public/circle/` | Complete the Circle at `/circle`: one hepatitis C prototype with a front door and four entries, `#patient`, `#staff`, `#doctor` and `#ferozsons`. `logic.js` holds the rules, `steps.js` the patient guide's words, `guide.js` the patient side, `script.js` the call script, `app.js` everything else. All people are invented. Check it with `node --test tests/circle.test.mjs`. Nothing on the site links to it, and search engines are asked to skip it |
| `scripts/cards.mjs` | Makes the picture shown when an article is shared: `node scripts/cards.mjs` |
| `src/boot.js` | The opening screen: first page only, once per visit, never with reduced motion |
| `src/sound.js`, `public/sounds/` | Sunny music that circles the listener, and short touches for taps, typing, replies and stories. Off until the visitor switches it on. Recordings in the public domain (`CREDITS.txt`) |
| `src/light.js` | The moving light behind the photo, the projects and the contact section. It draws in a background thread, so it never slows the page |
| `scripts/build.mjs` | Builds the pages |
| `scripts/drawings.mjs` | The line drawings, stage rings, blood pressure dial and the 100-eyes chart |
| `scripts/specimens.mjs` | The drawn eye and the drawn culture plate |
| `scripts/print.mjs` | Makes the PDF, the share picture and the still pictures of the light |
| `public/` | Pictures, fonts and icons |

**Your photo:** replace `public/img/uzair-cut-640.webp` and `public/img/uzair-cut-960.webp`. Both are square, with the background removed.

**Logos:** a course shows `public/img/logo-NAME.webp` (168 px) and, on the first screen, `logo-NAME-s.webp` (96 px), where NAME is its `logo` in `content/site.json`. Without a `logo`, it shows its `letters` instead.

## Fonts and rights

Newsreader and Source Sans 3 are free fonts under the SIL Open Font License (`public/fonts/LICENSES.txt`). Text and pictures © Uzair Ahmad. The institute logos belong to the institutes. They appear only beside the course studied or the work done there.
