# Uzair Ahmad's portfolio

Plain HTML, CSS and a little JavaScript, built by one small Node script. No framework, no `npm install`.

## Change the words

Everything you read on the site is in **`content/site.json`**. The home page, résumé, PDF, search data and "Ask Uzair" all use it, so one edit changes them all.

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
| Questions and answers | `faq` |
| Contact section, and how a WhatsApp message to you begins | `contact` |
| "Ask Uzair" | `ask` |
| Résumé headline, summary and skills | `resume` |

The PharmEvo case study has its own file, `content/case-study.json`. While that file is missing, the site leaves the case study out, and every link to it too. To show it, rename `content/case-study.draft.json` to `content/case-study.json`. Do this only once you know your internship agreement allows it. The live repository is public, so do not put the draft there.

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

## Refresh the PDF résumé and share picture

Do this after changing your headline, experience, projects or contact details:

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
| `content/site.json` | All the words, except the case study |
| `content/case-study.json` | The PharmEvo case study, when it is shown |
| `src/tokens.css` | Colours, fonts, sizes, spacing, glass and timing, each set once |
| `src/site.css`, `src/resume.css`, `src/print.css` | Layout of the home page, of the résumé, and of the home page on paper |
| `src/motion.css` | Everything that moves. It switches off for people who ask their device for less motion |
| `src/main.js` | The phone menu, the Ask Uzair panel and the highlights that follow you. The page works without it |
| `src/light.js` | The moving light behind the photo, the projects and the contact section. It draws in a background thread, so it never slows the page |
| `scripts/build.mjs` | Builds the pages |
| `scripts/drawings.mjs` | The line drawings, stage rings, blood pressure dial and the 100-eyes chart |
| `scripts/specimens.mjs` | The drawn eye and the drawn culture plate |
| `scripts/print.mjs` | Makes the PDF, the share picture and the still pictures of the light |
| `public/` | Pictures, fonts and icons |

**Your photo:** replace `public/img/uzair-cut-640.webp` and `public/img/uzair-cut-960.webp`. Both are square, with the background removed.

**Logos:** a course shows `public/img/logo-NAME.webp` (168 px) and, on the first screen, `logo-NAME-s.webp` (96 px), where NAME is its `logo` in `content/site.json`. Without a `logo`, it shows its `letters` instead.

## Fonts and rights

Newsreader and Source Sans 3 are free fonts under the SIL Open Font License (`public/fonts/LICENSES.txt`). Text and pictures © Uzair Ahmad. The institute logos belong to the institutes. They appear only beside the course studied there.
