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

Fastify renders the NEVER LOCALHOST store with one of two product card builds from Zephyr.
The browser loads the same build to hydrate the page.
The direct Zephyr URL runs a separate browser demo.

## Quick Start

Use Node.js 24 and pnpm 10.33.0. Sign in to Zephyr before you deploy.

```bash
npx degit ZephyrCloudIO/zephyr-examples/module-federation/ssr-runtime-remotes my-app
cd my-app
pnpm install
pnpm build
```

The build deploys stable cards, candidate cards, and the Vite host in that order.
It then bundles Fastify for your own Node.js server.
Each deployment has its own URL. Both remote URLs also open standalone stores.

For local UI development, run `pnpm dev`. Open `http://localhost:6220`.
Vite loads the stable card from Rsbuild on port 6221. This mode omits SSR and the release controls.

## Try the browser demo on Zephyr

Open the **host** URL from the build log. Check for **Browser only**.
Zephyr serves the static files. The controls change only the current URL and have no effect on Fastify traffic.

1. Select **Shop the Drop**. Open the Edge Hoodie, select a size, and add it to the cart.
2. Select **Inspect Release** and then **Preview candidate**. The candidate adds model photos and **Quick add**.
3. Set **Canary %** to 25 and **Bucket** to 24. Select **Apply rollout**. The candidate stays active.
4. Change **Bucket** to 25. Apply the rollout again. The stable cards return.
5. Select **Roll back** to clear the preview and set the percentage to zero.

Each navigation loads one pinned remote in a new page. The cart persists in session storage for that tab.
Checkout simulates an order and takes no payment.

## Try server rendering

Start Fastify after the build. The selectors in [host/.env.example](host/.env.example) are optional.

```bash
PORT=6222 CANDIDATE_PERCENT=25 ALLOW_PREVIEW=true pnpm start
```

Open `http://localhost:6222`. The header shows **Fastify SSR**.
The release panel changes from **Server HTML** to **Hydrated** when React takes control.
Fastify ignores the browser demo's query parameters.

Run these requests in a second terminal. Expect stable, candidate, and candidate, respectively.

```bash
curl -si -H 'Cookie: ze_bucket=25' http://localhost:6222/
curl -si -H 'Cookie: ze_bucket=24' http://localhost:6222/
curl -si -H 'Cookie: ze_bucket=25' -H 'x-zephyr-preview: candidate' http://localhost:6222/
```

Compare `x-zephyr-cohort` and `x-zephyr-remote-origin` with the card markup and the serialized `remoteOrigin`.
Fastify also logs these values and sends `cache-control: private, no-store` to prevent shared caching.

Stop the server. Run `PORT=6222 CANDIDATE_PERCENT=0 ALLOW_PREVIEW=false pnpm start` to return all traffic to stable.
Changing these settings requires a restart. It does not require a build.

## How the builds work

- [Rsbuild](remote/rsbuild.config.ts) compiles [ProductCard](remote/src/ProductCard.tsx) twice with different release constants.
  Each release includes a browser container and a Node.js container under `/server/`.
  The Zephyr plugin uploads the pair as one static snapshot.
  Its deployment hook writes `remote/zephyr-stable.json` or `remote/zephyr-candidate.json`.
- [Vite](host/vite.config.ts) pins both remote URLs and records its own Zephyr URL in `host/server/zephyr-deployment.json`.
  The server bundle includes all three records. Git ignores the generated files.
- [Fastify](host/server/render.tsx) uses the pinned host HTML as its shell.
  It loads the selected remote's `server/mf-manifest.json` and renders the cards with React 19.
- [The browser](host/src/entry-client.tsx) reads the server's chosen origin from the HTML.
  It loads `/mf-manifest.json` from that origin before it calls `hydrateRoot`.
  The direct Zephyr page has no server props. It uses `createRoot` and the two pinned URLs instead.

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
If the candidate fails on first load, Fastify tries stable. If neither loads, the store shows a message in the catalog.

### Load remote code safely

The server executes remote code. Restrict `ALLOWED_REMOTE_HOSTS` to trusted HTTPS hosts.
The default allows `zephyrcloud.app` and its subdomains.

The Module Federation runtime shares React as a singleton and registers each build under `product`.
It loads builds in sequence with `registerRemotes(..., { force: true })` and caches each component by origin.
The runtime warns when it replaces a registration. Loaded components can still render concurrently.
Keep lazy imports out of server-rendered cards. A later import could use the next build's registration.

## Tests

Stop the local server first. After `pnpm build`, run the following commands.

```bash
pnpm exec playwright install chromium
pnpm test
```

Playwright visits the recorded Zephyr URLs and starts Fastify on ports 6222 through 6224.
It checks desktop and mobile layouts, shopping, preview, rollout, rollback, fallback, and hydration.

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
