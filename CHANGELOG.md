# Changelog

All notable changes to the Zapier integration will be documented in this file. Earlier versions are not listed.

The format is inspired by Keep a Changelog.

## [Unreleased]

## [2.0.0] - 2026-12-30

- Same steps and behavior as 1.2.0. The major version is raised because 1.2.0 removed the **Proxy type** field and masked the **API key** field, which Zapier treats as breaking changes.
- Zaps on 1.x versions are not moved automatically. Open each Zap, switch the Geonode steps to 2.0.0 and test them.

## [1.2.0] - 2026-12-23

- Every request uses datacenter routing. The **Proxy type** field is removed from **Extract URL**, **Extract URLs in Batch** and **Crawl Site**; a value saved in an existing Zap is ignored. **Proxy country** still works.
- The **API key** field in the connection dialog is masked.
- Step descriptions and field help texts are shorter.

## [1.1.3] - 2026-11-30

- The **Base URL** help text in the connection dialog links to the Geonode API docs.
- **Find Job by ID** shows a dropdown of recent jobs for the chosen job type in the **Job ID** field, as Zapier's check D004 recommends. You can still map an ID from an earlier step. Changing **Job type** refreshes the list.
- The app sets `cleanInputData: false`, as Zapier's check D028 recommends, so Zapier no longer strips empty fields before the code runs. Requests to the API are unchanged: the code already drops empty values. Blank rows in **URLs** and **Output formats** are dropped too, so an empty row no longer reaches the API as an empty URL.

## [1.1.2] - 2026-11-27

- **Find Job by ID** encodes the Job ID before putting it into the request path. Before, a value like `../webhooks` resolved to `/v1/webhooks`, and an ID with `?`, `#` or `/` broke the request. Real job IDs are UUIDs and are sent unchanged.

## [1.1.1] - 2026-11-24

- Error messages start with `Geonode API error (<status>)` instead of `Scraper API error`, following Zapier's publishing requirement 1.7. A refused API key (401) says: "Your Geonode API key was not accepted. Copy a current key from the Geonode dashboard and reconnect." A 403 keeps the API's message, because it can also mean a blocked site or a restricted plan.

- The connection has no custom label. It showed the API host, which names no account; Zapier now shows its default name.

- The **Base URL** help says to leave the default unless Geonode support asks to change it. The field and its https geonode.io check are unchanged, so existing connections keep working.

- Input and output field labels use sentence case, as Zapier's build guidelines ask, such as **Wait for completion** and **Tokens charged**. Field keys are unchanged, so mapped fields keep working.

- **Map URLs** and **Find Job by ID** descriptions start with "Discovers" and "Finds".

- Samples hold only keys that live results have. The **Map URLs** sample drops `warning`, which the API leaves out when empty. The **Find Job by ID** sample keeps the keys every job type has (`job_id`, `status`, `created_at`, `completed_at`); its other output fields follow the chosen **Job type**.

- README, guide and `package.json` describe Geonode with the approved listing copy and no "scraping" wording. The sign-up link is `https://app.geonode.com/signup`. The guide links this folder to app 243288 with `zapier-platform link` instead of registering a duplicate app.

## [1.1.0] - 2026-11-08

- **Job Completed** unwraps the API's webhook envelope (`{event, webhook_id, delivery_id, timestamp, data}`). Every result now has `id` (the job ID), `event_type`, `job_id`, `status` and `status_url`; extract events add the job result, batch and crawl events add `counts`. Test data from recent jobs has the same shape, and output fields follow the chosen event. Before, Zaps got the envelope as is, and test data had another shape.

- Every step finishes within Zapier's 30-second limit. A sync **Extract URL** sends `timeout: 20000`, so the API stops a slow page and does not bill it. **Wait for Completion** checks the job for up to 25 seconds and then returns the running job's ID and status instead of an error. The **Poll Interval (ms)** and **Poll Timeout (ms)** inputs are gone.

- Retries work again: Zapier threw on 5xx before the retry loop saw the answer. A 5xx is now retried while the retry fits in the time left; a 429 is left to Zapier, which runs the step again later.

- The API key is sent only to https addresses on geonode.io. A blank **Base URL** means `https://scraper.geonode.io`. The connection fields link to the dashboard and the API docs.

- Error messages read every error shape the API uses. A validation error shows its field and first message, such as `url: Value error, URL must contain a valid hostname.`

- **Find Job by ID** asks for at most 50 batch or crawl results per page, the API's maximum, and 10 by default. It used to ask for 100, which the API refused.

- User-facing text no longer says "scrape", following Zapier's publishing requirement 1.7. **Batch Scrape URLs** is now **Extract URLs in Batch**; its key `batch_scrape` is unchanged, so existing Zaps keep working.

- `zapier-platform-core` and `zapier-platform-cli` 19.3.0.

- The integrations page link and package homepage point to this integration's own page.

- Removed the internal repository preparation notes and links to the old monorepo.

- README links to the Scraper API product page, and `package.json` names this repository.

## [1.0.2] - 2026-10-19

- Every request sends `X-Geonode-Client: zapier/<version>`, so the API can tell Zapier traffic apart. Zapier sets its own User-Agent, which is why this is a separate header.
