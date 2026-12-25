# Lakeshore preview

Use the Node version in `.nvmrc`, run `npm ci` and `npm run dev`, then open [Lakeshore](http://localhost:3000/lakeshore). The first build downloads DM Sans and EB Garamond through Next's font loader. Visitors get the fonts from this site.

The six main pages, project stories and article are unlisted and ask crawlers to skip indexing. Anyone who knows the URL can visit if the branch is deployed. The existing homepage, site navigation and sitemap do not advertise the preview.

The main desktop column is 810px wide. The skyline spans the viewport. The home introduction and solar chart share one grid row so opening or closing the chart keeps both actions in place. Check the entire lighting picker at 1280 × 720 and 375 × 667. On smaller screens, the page scrolls naturally. The gallery keeps its full-screen mode and the phone form keeps 16px inputs.

## Website history

The footer links directly to [Version 1](http://localhost:3000/history/v1). The original design opens at the top of its homepage. The strip above the original navigation lets visitors return to Lakeshore. The short URL `/history` opens the newest archived version.

While Lakeshore is in preview, `src/app/history/v1` shares the production pages, article, project records and assets. The reference for this edition is the production branch at `a82ef04`. `ClassicLink` keeps page links inside the edition, including project queries and article links. Downloads, external links, contact delivery and theme settings keep their original behaviour. The archive has noindex metadata and stays out of the sitemap.

At the homepage switch, preserve the outgoing production pages and their content dependencies under Version 1 before replacing their public routes. Keep the article and its images, project records and résumé from that release. Change `currentSite` in `src/lib/siteHistory.ts` to point to the new home at `/`. Check the old homepage, a consulting deep link, the article, contact form and résumé against the outgoing release.

For each later design, give it a permanent path under `/history` and prepend its label and path to `siteHistory`. The footer will open that edition and the strip on each archived page will show the other versions.

## Try the Toronto clock

- Select **Sunrise**, **Noon**, **Sunset** or **Night** using the swatches at the water's edge. The clock marks this as a preview. The same setting follows you between preview pages for the current tab.
- Open the Toronto clock. Drag or tap the chart, use the arrow keys to move one minute at a time, or jump to sunrise, noon or sunset. The chart shows actual solar elevation. The illustration uses a compressed arc from the right at sunrise through the top centre at 12 PM Toronto time to the left at sunset. Night previews 10 PM or, on long summer days, the first full minute of darkness after that.
- Escape, the clock button and a click outside the chart dismiss a temporary scrub and restore the prior choice. **Now** or **Live** clears the preset and returns to the current Toronto time. The line and dot accelerate, follow the same instant as the skyline and ease to a stop. If the shorter route crosses midnight, the marker fades between the chart edges. Dragging or using the arrow keys takes control immediately.
- The horizon markers begin the illustrated sunrise and sunset transitions. The sun sinks behind the buildings on the left while the sky passes through a peach afterglow and blue hour. Its reflection fades as the last light leaves the water. Dawn mirrors this on the right with a cooler pink and blue palette. Morning and evening colours blend into daylight up to 18° of elevation. Dragging the dial paints each moment directly. Presets follow the shorter path around the clock in up to 2.4 seconds, or switch immediately with reduced motion enabled.
- The crescent rises on the right in the evening, reaches the centre at local midnight and sets on the left at dawn. Its position and reflection follow elapsed time between sunset, midnight and sunrise. This is an illustration, independent of astronomical moonrise and lunar phase.
- Live mode uses the device's UTC instant and Toronto's coordinates (43.65° N, 79.38° W). The illustrated view faces north. Live and Preview share the same east-to-west arc so switching between them at the same time keeps the sun in place. The dial gives the calculated compass direction and elevation. The illustration centres civil noon, which can differ from solar noon. The moon and tower colours are illustrative.

`src/app/lakeshore/solar.ts` calculates position from the [US Naval Observatory solar approximation](https://aa.usno.navy.mil/faq/sun_approx) and [horizon coordinates](https://aa.usno.navy.mil/faq/alt_az). Sunrise and sunset use a solar centre elevation of −0.833°. Each local midnight is calculated independently using `America/Toronto`. The chart spans 23, 24 or 25 hours and distinguishes EDT from EST in the repeated hour. Time updates every 15 seconds while visible and on return to the tab.

`waterfront.js` draws the city on a canvas and uses WebGL for the water when available. A 2D path works without WebGL. Reduced motion disables the continuous animation and preset glide. The CV and contact page use still versions of the same scene. The skyline caches at most two city layers as the light changes.

The artwork fills the available width. When its displayed proportions change, the renderer adjusts the sun and moon around their centres using the canvas’s horizontal and vertical scales. Their paths and the roof line stay fixed in the artwork. The browser test compares the noon sun’s two visible diameters from phone to ultrawide sizes.

`gulls.ts` schedules short visits separated by stretches of empty sky. Watch the trailing pair turn back as the first flock heads east. Later groups cross the harbour, rise from behind the roofs or fly out of view. The renderer uses the skyline itself to hide birds behind buildings. Drag the clock through the late afternoon to see them descend in stages. The last birds are in by 5° of solar elevation and reappear at dawn.

`sailboats.ts` schedules four illustrated crossings relative to Toronto sunrise and sunset. Scrub through the day to see the first sail enter from the left, larger boats pass in opposite directions and the last wake clear the left edge before dark. Hold the clock still and the boats keep sailing at different speeds, with a pause off screen between trips. The lake stays empty overnight. Reduced motion keeps each scene still until the time changes.

## Work

Work features three consulting case studies and four software projects. Home shows one of those four at a time. Switch between Jolify for PowerPoint, Social Knowledge, Traefik Rules Manager and Market Call Summaries using the buttons below the preview. The controls stay in place as descriptions change.

The index mixes consulting and software in the first eight entries. Lists of nine or fewer stay open. Click a topic tag or use the topic menu to filter the list. Search checks every entry in the selection, including collapsed rows. Each word can match a different field, so “Deloitte 2025” works. Filters, expansion and search text stay in memory while a reader visits stories within Work.

Expanding the list moves keyboard focus to the first newly revealed project. Collapsing it or clearing filters brings the topic menu back into focus. Use `SectionLink` for jumps within the preview so a repeated click scrolls to the target and browser Back still restores the correct page after a visit to a story.

The build generates a `/lakeshore/work/[slug]` page for each of the 29 consulting and nine software projects. Consulting records come from `src/app/projects/data.ts`. The current entries all carry the Deloitte logo. Check the employer before adding engagements from another firm. Software descriptions and slugs live in `src/app/lakeshore/work/software.ts`, which looks up the original logos, links and publication status by name. Add a short note and a drawing in `ToolFigures.tsx` for smaller tools or a feature in `stories.tsx`. Public project links remain available in the reader. The original `/projects` gallery and Version 1 remain unchanged.

Jolify’s sample slide illustrates alignment and distribution in the browser. The Traefik dashboard and Market Call Tracker images came from the local frontends with fictional data. Keep real hostnames, account information and private project data out of screenshots. Market Call Summaries retains its public portfolio name and describes the current tracker, which reads published episode information. The old Deploy Wizard website returned 404 when checked in December 2026. Keep its story available without an external link until a public destination exists.

The airport scene is an original illustration of an unnamed airport. The inbox image comes from the [Social Knowledge demo](https://github.com/stephenjoly/social-knowledge/blob/main/docs/screenshots/inbox-framed.png) and uses synthetic clips. Keep estimated annual savings separate from measured project outcomes. The CRM calculator illustrates processing time at two hours or 15 seconds per run and excludes review and delivery.

## Content and release boundaries

- The glass highlight slides between the five navigation links and stretches slightly in transit. It follows pending navigation, keyboard input and browser history. Reduced motion switches the highlight instantly. Lakeshore reserves space for classic scrollbars so the links stay in place when About fits on screen and Home or Work requires scrolling.
- When you switch pages, the content fades out over 120 ms and the next page fades in over 210 ms. The header stays interactive. The scroll position changes while the content is transparent. History restores and browsers without a view transition use just the entrance fade. Same-page links, filters and reduced motion skip the effect.
- About at `/lakeshore/about` pairs the existing portrait with Stephen’s [LinkedIn bio](https://www.linkedin.com/in/stephenjoly/), a link to the preview CV and the same Off the clock gallery as Home. The bio is a static copy. All five navigation links use text labels. On phones, the lighting control on inner pages takes the place of the SJ monogram so the links stay centred.
- The preview CV uses the shorter profile copy in `cv/chapters.ts`, with nine section links and employer logos. The redacted résumé PDF is available in the introduction and after the last entry. Get in touch stays in the header. The existing `/cv` is unchanged.
- Home and CV link to `/lakeshore/articles/caribbean-canada`. It uses the original MDX and seven photos with a Lakeshore layout. The original article and Version 1 still use the default layout.
- Get in touch stays within the preview at `/lakeshore/contact`. The time above the form is always Toronto's current time, even with a manually selected lighting preset. It reuses the site's existing contact validation, endpoint and confirmation. Playwright simulates both failure and success without sending mail.
- **Off the clock** on Home and About arranges five photos in an arc. Select a side photo to bring it to the centre. You can also swipe, drag, scroll horizontally with two fingers, or use the arrows. Only the centre photo shows the magnifying glass. Select it to fill the gallery with the title and description at the lower left. **Full screen** shows the uncropped photo and uses the browser window if native full screen is unavailable. **All photos** returns to the arc with the same photo centred. Escape backs out one level at a time. Reduced motion skips the transitions.
- Each homepage metric opens the matching Lately chart. The URL stores the metric and the 7-day or 30-day range, so Back and reload restore that view. For example, `/lakeshore/lately?metric=github&days=7` shows the last week of contributions. Changing the selection replaces the current history entry. Both pages read the same dated snapshot. Hover, tap or use the arrow keys to inspect daily values. A tap keeps the day selected until focus leaves the chart. Open a model family to see its breakdown.
- The default build uses labelled examples. For local QA, supply a JSON snapshot matching the `Snapshot` type in `activity-data.ts` through the process environment. For example, run `LAKESHORE_ACTIVITY_JSON="$(cat output/lakeshore/activity.json)" npm run dev -- --hostname 127.0.0.1` with a local, ignored snapshot file. Null dictation counts indicate missing days. The app has no connection to personal accounts. Both pages embed the supplied totals and model labels, so use the variable only on loopback and leave it unset for public builds. The standalone server does not need the source file.
- A homepage cutover is a separate release decision. Review the preview, confirm the public activity figures and verify the existing public URLs and metadata before changing the entry point.

## Verification

Run `npm run lint`, `npm run typecheck`, `npm run test:contact`, `npm run test:runtime`, `npm run test:e2e` and `npm run build`. Playwright uses Chromium on localhost. The runtime suite includes the Toronto almanac checks, calendar transitions and a year of preset comparisons.
