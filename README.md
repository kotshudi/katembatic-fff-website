# Katembatic FFF

The company website and publishing workspace for Katembatic FFF — Family, Faith and Finance.

## Content

Founder: Frédéric Nzengete Katemba. Co-founder: Moise Diangelo Katemba.

The directory describes OpenPath, Katemba Solidarity Funds, Katembatic Store Hub, Katembatic Career Center, Katembatic Business Boost, K-Auction, K-Track, K-Compass, K-Stream, K-Mesh, Katemba’s and K-AI. Each has a factual project description and a stated development stage. Graceland client work and Moise’s personal portfolio are listed separately. Unknown launch dates, metrics and public project URLs are not invented.

`src/prepared-content.json` is the authored first edition. The build renders it into accessible HTML so the complete company story and directory remain readable without JavaScript or when the content service is unavailable. The public JavaScript subscribes to the published Firestore edition and updates the page when administrators save changes.

## Admin

Open `admin.html` next to the website URL. The workspace edits company identity, founder/co-founder, story, vision, values, projects and related work. It supports adding, removing and reordering entries, validated publication, draft-state feedback, connection-error recovery and JSON backup downloads. Empty new drafts cannot be published until their required fields are filled.

The owner chose to reuse the existing Firebase project `moise-portefolio`. Company content uses `companySite/main` and `companyBackups`, separate from all portfolio documents. Sign-in requires the verified owner email `mozartkats01@gmail.com` or an existing trusted `admin` custom claim. This app does not create administrator accounts or grant claims.

Publishing uses one Firestore transaction to back up the previous edition and write the new content. Revision checks reject conflicting saves. Backups are private and immutable. Downloading a backup exports the current editor content; restoration is not exposed in this version.

## Required Firebase setup

Deploy `firestore.rules` to the existing project before the company admin can read or save. The rules preserve the portfolio’s eight content collections and existing backups while adding the company collections. Keep this shared rules file aligned with the portfolio repository before future deployments; deploying an older portfolio-only rules file would disable company publishing again.

```sh
npx firebase-tools deploy --only firestore:rules --project moise-portefolio
```

After the rules are deployed, sign into `admin.html`, review the prepared content and select **Save & publish**. GitHub publishing alone does not deploy Firestore rules or populate the database. If access is denied, the admin keeps publication disabled and explains the prerequisite. No production Firebase write or authenticated save has been verified by the implementation environment.

## Development and hosting

```sh
npm ci
npm run build
npm test
npm run dev
```

This repository remains compatible with GitHub Pages serving `main` from the root. The committed `index.html`, `admin.html`, styles, logo and `assets/app/` bundles are the runnable website; no server-side Node process is required. `.nojekyll` preserves static-file serving. Hosting configuration is managed separately in GitHub settings.

Edit source under `src/` and `script.js`, then rebuild and commit the generated files. Do not hand-edit `assets/app/`. The build updates the authored HTML fallback and bundles Firebase modules; both pages use relative asset URLs for GitHub Pages subpaths. The Firebase browser configuration is public project identification, not an administrator credential. Never commit service-account keys or login tokens.

## Checks

`npm test` checks complete project content, safe HTML rendering, URL validation, duplicate/incomplete record rejection and contact validation.

With Java installed, run the access-rule tests in an isolated demo project:

```sh
npx firebase-tools emulators:exec --only firestore --project demo-katembatic "npm run test:rules"
```

These tests cover public company/portfolio reads, rejected anonymous and unverified writes, verified-owner access, immutable backups and isolation from other collections. The Firebase plugin connection is not needed to build or publish the GitHub Pages files, but live database setup still requires authorised Firebase access.

Validation completed: production bundle build, five content/rendering tests, four Firestore emulator access tests, JavaScript syntax checks and static local-link/HTML identifier checks. Browser review was blocked by the browser session usage limit; authenticated production publishing and live Firebase rule deployment remain unverified.
