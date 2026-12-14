# Automatic Instagram updates

The daily workflow is prepared but disabled until account setup is complete. It uses Meta’s official Instagram API, not public-page scraping. No credentials belong in website JavaScript or this repository.

## Connect once

1. Use an Instagram Creator or Business account. In a Meta Business developer app, add Instagram API with Instagram Login and connect `mareomni` with `instagram_business_basic` read access.
2. Generate an Instagram user access token in the app dashboard. Store it as the repository Actions secret `INSTAGRAM_ACCESS_TOKEN`.
3. Set the repository Actions variable `INSTAGRAM_SYNC_ENABLED` to `true`, merge this PR, then run **Sync Instagram commentary** manually once from Actions to verify account access.
4. Confirm the host deploys the resulting bot commits. A GitHub Pages Actions deployment may need an explicit deployment step because commits made with `GITHUB_TOKEN` do not start other workflows.

Meta setup: https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-instagram-login/get-started

Dashboard tokens currently last 60 days. Renew the secret before expiry; an expired token fails the workflow rather than publishing incomplete data. This does not include automatic token renewal.

## Selection behavior

Runs daily at 12:23 UTC (07:23 EST / 08:23 EDT). Adds previously unseen videos after December 13, 2026. Uses actual caption first lines as titles and downloads persistent thumbnail copies. Inserts matching commentary into the collection, so existing graph nodes immediately include it. Preserves film numbering, film/TV order, and writing.

Caption rules match technology, ambition, art, friendships, gaming, and music; beauty, feng shui, Owl City, ads, giveaways, and explicitly labeled films/documentaries are skipped. Unclear captions are skipped. This is caption-based classification, not video understanding: a vague caption can miss a relevant post and a matching keyword can misclassify one. New films stay manually curated so their category and append-only order remain intentional. Imported commentary uses Instagram embeds unless an original video is supplied separately.

Disable imports by setting `INSTAGRAM_SYNC_ENABLED` to `false`. Remove or correct any imported entry directly in `catalogue.js` as usual.
