---
name: Server-Rendered Federated Remotes with Canary Releases
slug: module-federation/ssr-runtime-remotes
description: Your own Fastify server renders a Module Federation remote it loads from Zephyr at runtime, with canary and preview releases decided per request
framework: react
bundler: rsbuild
features: [module-federation, ssr, typescript]
complexity: advanced
---

# Server-Rendered Federated Remotes with Canary Releases

The host and remotes import shared views, styles and product photos from [zephyr-examples-storefront](https://www.npmjs.com/package/zephyr-examples-storefront).
[The host](host/src/App.tsx) uses the shared footer. Fastify still selects the product remote for each request.

The NEVER LOCALHOST store loads five independent Module Federation remotes from Zephyr.
Fastify chooses a product release for each visitor and renders the store on the server.
React hydrates the page with the same five builds. The direct Zephyr URL runs the full store in the browser.

| Workspace | Bundler | Dev port | Responsibility |
| --- | --- | --- | --- |
| host | Vite | 7240 | Navigation, layout, footer, shared state, inspector and Fastify server |
| catalog | Rsbuild | 7241 | Hero, search, filters, grid and campaign |
| product (stable, candidate) | Rsbuild | 7242 | Product cards, details and recommendations |
| checkout | Rsbuild | 7243 | Quantities, discounts and demo checkout |
| account | Rsbuild | 7244 | Profile and release channels |
| design-system | Rsbuild | 7245 | v1.4 and v2.0 buttons, cards and design tokens |

The design remote exposes two themes in one deployment. The host also bundles the v1.4 components for fallback.
The channel controls simulate design changes in this tab. They do not change Zephyr tags, environments or deployments.

## Quick Start

Use Node.js 24 and pnpm 10.33.0. Sign in to Zephyr before you deploy.

```bash
npx degit ZephyrCloudIO/zephyr-examples/module-federation/ssr-runtime-remotes my-app
cd my-app
pnpm install --frozen-lockfile
pnpm build
```

The build deploys the five remotes. It builds the same product source twice with different settings for stable and candidate.
It builds the candidate first so the stable product remains the last deployment.
It then deploys the host and bundles Fastify for your Node.js server.
Run `pnpm dev:ssr` to build the deployments and start Fastify in one step.
Fastify returns HTTP 503 from `/healthz` until the fixed remotes and stable product load.
If a component throws during server rendering, Fastify returns HTTP 502 without exposing the error.

For local development, run `pnpm dev` and open `http://localhost:7240` when all five remotes are ready.
This mode loads the stable product from the local development server. The Zephyr plugins remain active.
To rebuild one remote, run a command such as `pnpm --filter ssr-store-catalog build`.
Run `pnpm build-host` to pin the new deployment.

## Inspect the storefront

1. Select **See How Remotes Compose**. The **Boundaries** switch turns on and the selector changes to **Split**.
2. Compare the tags and outlines. Each tag shows the region, bundler and design system version.
3. Open **Inspect Config**. Check the actual container names, exposed modules and manifest URLs.
4. Select **Manage channels** under Account. Change the catalog to Canary.
5. Switch between **v1.4**, **Split** and **v2.0**. The cart retains its contents.

The default is v1.4. In Split, Production uses v1.4 for the catalog and checkout.
Canary uses v2.0 for product details and recommendations. Preview uses v2.0 for Account.
The channel controls change the design system on this page. The product rollout below selects a different deployed build.

## Try the browser demo on Zephyr

Open the **host** URL from the build log. Check for **Browser only**.
Zephyr serves the static files. The controls change only the current URL and have no effect on Fastify traffic.

1. Select **Shop the Drop**. Open the Edge Hoodie, select a size, and add it to the cart.
2. In **Product card release**, select **Preview candidate**. The candidate adds model photos and **Quick add**.
3. Set **Canary %** to 25 and **Bucket** to 24. Select **Apply rollout**. The candidate stays active.
4. Change **Bucket** to 25. Apply the rollout again. The stable cards return.
5. Select **Roll back** to clear the preview and set the percentage to zero.

Each navigation loads the selected product build in a new page. The cart persists in session storage for that tab.
Checkout simulates an order and takes no payment.

## Try server rendering

Start Fastify after the build. The selectors in [host/.env.example](host/.env.example) are optional.

```bash
PORT=7250 CANDIDATE_PERCENT=25 ALLOW_PREVIEW=true pnpm start
```

Open `http://localhost:7250`. Select **Inspect Config** to see **Fastify SSR**.
The release panel changes from **Server HTML** to **Hydrated** when React takes control.
Fastify ignores the browser demo's query parameters.

Run these requests in a second terminal. Expect stable, candidate, and candidate, respectively.

```bash
curl -si -H 'Cookie: ze_bucket=25' http://localhost:7250/
curl -si -H 'Cookie: ze_bucket=24' http://localhost:7250/
curl -si -H 'Cookie: ze_bucket=25' -H 'x-zephyr-preview: candidate' http://localhost:7250/
```

Compare `x-zephyr-cohort` and `x-zephyr-remote-origin` with the card markup and the serialized `remoteOrigin`.
Fastify also logs these values and sends `cache-control: private, no-store` to prevent shared caching.

Stop the server. Run `PORT=7250 CANDIDATE_PERCENT=0 ALLOW_PREVIEW=false pnpm start` to return all traffic to stable.
Changing these settings requires a restart. It does not require a build.

## How the builds work

- [Rsbuild](rsbuild.remote.ts) builds a browser container and a Node.js container for each remote.
  [The registry](shared/remotes.ts) defines their ports, names and exposed modules.
  Zephyr uploads each pair as one static snapshot. The Node.js files use the `/server/` path.
  Rsbuild compiles [ProductCard](product/src/ProductCard.tsx) twice. The candidate adds model photos and a direct cart action.
- [Vite](host/vite.config.ts) reads each remote's `zephyr-stable.json` and `product/zephyr-candidate.json`.
  The deployment hook records those builds and the host URL in `host/server/zephyr-deployment.json`.
  Git ignores the generated files.
- [The server build](host/vite.server.config.ts) embeds the Vite client HTML and the pinned deployment record in one Node.js bundle.
  [Fastify](host/server/fastify.tsx) loads the five remote Node.js manifests in parallel. It uses the pinned host URL for scripts, styles and images.
  It serializes the selected product origin, the four fixed origins and any missing regions into the HTML.
- [The browser](host/src/entry-client.tsx) loads each matching browser manifest before it calls `hydrateRoot`.
  If another remote fails during startup, React renders the available regions again. The release panel shows **Client fallback**.
  The direct Zephyr page uses `createRoot` with the build records from Vite.

### Select a release

[The server](host/server/remotes.ts) assigns a bucket from 0 through 99 and saves it in the `ze_bucket` cookie.
Buckets below `CANDIDATE_PERCENT` get the candidate. Use whole percentages from 0 through 100. The default is zero.
The preview header overrides the bucket only when `ALLOW_PREVIEW=true`.

Leave `REMOTE_SELECTOR` and `CANDIDATE_SELECTOR` empty to use the stable and candidate pins.
To release a compatible card independently, set either selector to a Zephyr environment, tag, or version range.
Both selectors refer to the same remote application. The latest build after `pnpm build` is the candidate.

The server requests the immutable version URL from the Zephyr resolver.

```text
GET https://api.zephyr-cloud.io/v2/builder-public-api/resolve
    ?name=<remote application_uid>&version=<selector>&url_mode=version
```

After 15 seconds, the next request starts a background refresh.
Move a tag or environment to another version to release or roll back without a restart.
[The cache](host/server/stale-cache.ts) keeps the last working build if a refresh fails.
If the candidate fails on first load, Fastify tries stable. If both fail, the catalog uses basic cards and the product region shows an error.

### Load remote code safely

The server executes remote code. Restrict `ALLOWED_REMOTE_HOSTS` to trusted HTTPS hosts.
The default allows `zephyrcloud.app` and its subdomains.

The Module Federation runtime shares React as a singleton and registers each product build under `ssr_product`.
It loads product builds in sequence with `registerRemotes(..., { force: true })` and caches each component by origin.
The runtime warns when it replaces a registration. Loaded components can still render concurrently.
Keep lazy imports out of server-rendered cards. A later import could use the next build's registration.

## Tests

Run `pnpm typecheck` to check the host, remotes and tests without deploying.
On a clean checkout, `pnpm test` builds and deploys the examples before Playwright starts.
Run `pnpm test:deployed` to reuse an existing build and its deployment record.

```bash
pnpm exec playwright install chromium
pnpm test
```

Playwright visits the recorded Zephyr URLs and starts Fastify on ports 7246 through 7248.
It checks the inspector, channel changes, desktop and mobile shopping, release selection, rollback and same-build hydration.
It compares the build headers and HTML for 20 concurrent requests. It blocks each remote entry separately to check that the other regions still work.
The tests use the URLs from your build. They require network access to Zephyr.

## Deploy

### AWS (ECS Express Mode)

```bash
pnpm build
cd host
docker build --platform linux/amd64 -t ssr-runtime-remotes .
# push to ECR, then:
aws ecs create-express-gateway-service \
  --service-name ssr-runtime-remotes \
  --execution-role-arn arn:aws:iam::<account>:role/ecsTaskExecutionRole \
  --infrastructure-role-arn arn:aws:iam::<account>:role/ecsInfrastructureRoleForExpressServices \
  --primary-container '{"image":"<account>.dkr.ecr.<region>.amazonaws.com/ssr-runtime-remotes:latest","containerPort":8080}' \
  --health-check-path /healthz \
  --monitor-resources
```

See the [Express Mode guide](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/express-service-getting-started.html) for the two IAM roles.
You can also run this Node.js container on other container platforms.
This example requires a runtime that can evaluate downloaded JavaScript.

## Learn More

- [Zephyr Cloud Docs](https://docs.zephyr-cloud.io)
- [Zephyr environments](https://docs.zephyr-cloud.io/features/environments)
- [Module Federation runtime API: `registerRemotes`](https://module-federation.io/guide/runtime/runtime-api.html#registerremotes)
- [Rsbuild multi-environment builds](https://rsbuild.rs/guide/advanced/environments)
