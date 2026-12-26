# Samuel Dsouza · Portfolio

[Visit the site](https://samueldsouza.is-a.dev/) · [Selected work](https://samueldsouza.is-a.dev/projects) · [Edit the project list](components/home/PortfolioProjects.tsx)

I wanted visitors to be able to try a screen from each project while reading about it. The case studies include small, interactive versions of the original interfaces. They run entirely in the browser with sample data.

[![Portfolio homepage with a football clip, illustrated margins and floating navigation](docs/screenshots/home.png)](https://samueldsouza.is-a.dev/)

## Selected work

The homepage opens with the six projects pinned on [GitHub](https://github.com/samsaturn007-git). The [Projects page](https://samueldsouza.is-a.dev/projects) includes the full gallery, more repositories and private work. Keep the ordered lists in [PortfolioProjects](components/home/PortfolioProjects.tsx) in sync with the pins. [ProjectsView](components/projects/ProjectsView.tsx) handles filters, screenshots and links to releases, demos and npm.

## Résumé

[Edit the LaTeX source](resume/main.tex) in Overleaf using pdfLaTeX. The file is self-contained. Download the compiled A4 page as [Samuel_Dsouza_Resume.pdf](public/Samuel_Dsouza_Resume.pdf) and render it at 1344 × 1900 pixels for the [mobile preview](public/assets/resume-preview.webp). Commit all three together so the [résumé page](https://samueldsouza.is-a.dev/resume) stays consistent across devices.

## Three interfaces to try

**[Arthik360](https://samueldsouza.is-a.dev/work/arthik360)**
Switch between a week, a month and a year. The balance chart and comparison figures change together, so you can read the same account at three different scales.

[![Arthik360 interactive balance chart with one week, one month and one year controls](docs/screenshots/arthik360.png)](https://samueldsouza.is-a.dev/work/arthik360)

**[Smart X](https://samueldsouza.is-a.dev/work/smart-x)** follows a resident using city services on a phone. **[Smart City Management AI](https://samueldsouza.is-a.dev/work/smart-city)** shows the operator’s view of alerts and sensor readings. Open them side by side to see how the same information changes with the audience.

## Follow an interaction through the code

On the Arthik360 page, switch from the weekly view to the yearly view and back. The chart and comparison figures should return to their original values. The [preview component](components/project-preview.tsx) keeps the interaction in the browser, so the demo can be explored without signing in to a financial account.

To add a case study, begin with the [project data](lib/portfolio.ts), then inspect how the preview component selects the matching interface. Check the same controls at phone width and with a keyboard.

## Behind the pages

Next.js App Router and TypeScript handle the routes and project data. Motion drives the transitions. The site also uses locally bundled fonts and a procedural Canvas illustration.

- [Portfolio content](lib/portfolio.ts) holds the project descriptions, experience and profile details.
- [Project previews](components/project-preview.tsx) pair the sample datasets with their controls.
- [After hours](components/after-hours.tsx) contains the hobbies panel.

## Run locally

Use Node.js 22 and npm. The site runs without credentials. Live WakaTime totals require an optional server-side token.

```sh
git clone https://github.com/samsaturn007-git/samuel-dsouza-portfolio.git
cd samuel-dsouza-portfolio
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). To check a change, stop the development server and run `npm run typecheck` followed by `npm run build`. Use `npm start` to preview the production build.

For Vercel, import the repository with the Next.js preset and Node.js 22. Keep the default build settings.

The marquee, word reveal and link underline in [components/wensity](components/wensity/) are adapted from the [Wensity UI registry](https://ui.wensity.com/components).

## WakaTime

To show today's coding time, set `WAKATIME_OAUTH_TOKEN` in the server environment and in `.env.local` for development. Use a [WakaTime OAuth token](https://wakatime.com/developers) with summary access. Keep the token out of client code and Git. The optional `WAKATIME_TIMEZONE` defaults to `Asia/Kolkata`.

The GitHub Activity section checks every minute while the tab is visible. Today and the six preceding calendar days make up the weekly total. Without summary access, the site falls back to the public weekly report, which normally ends yesterday.

## Site analytics

The footer and `/analytics` use the same counts. A first-party cookie stores only the last visit date for up to a year. A new browser or cleared cookie counts as a new visitor. Each page load or route change adds one view. The daily chart follows Indian Standard Time. Requests from known bots or browsers sending Do Not Track or Global Privacy Control are excluded.

Production uses a private Vercel Blob store connected through OIDC with `BLOB_STORE_ID`. It stores aggregate totals and seven days of daily counts. Local and preview environments keep separate, temporary in-memory counts. Run `node --experimental-strip-types --test tests/traffic.test.mjs` to check the counting rules.
