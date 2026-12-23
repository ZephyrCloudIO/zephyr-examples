import Fastify from 'fastify';
import { renderPage } from './render';
import { fixedNames, names } from '../../shared/remotes';
import shell from '../dist/index.html?raw';
import { App } from '../src/App';
import { RENDER_INFO_ID, type RenderInfo } from '../src/render-info';
import { chooseCohort, getRelease, loadFixed, origins } from './remotes';
import host from './zephyr-deployment.json';

// The client build produced both the shell and the pinned Zephyr URL. Embed the
// matching shell in the server bundle so a cold start needs only the remotes.
const hostOrigin = new URL(host.url).origin;
const template = shell.replace(/(\s(?:src|href)=")\//g, `$1${hostOrigin}/`);
const root = '<div id="root"></div>';
if (!template.includes(root)) throw new Error('Missing root element in the Vite client build');

const app = Fastify({ logger: true, keepAliveTimeout: 65_000 });
// A listening socket is not enough. Warm the same caches that serve the first request.
app.get('/healthz', async (_request, reply) => {
  const [fixed, stable] = await Promise.all([loadFixed(), getRelease('stable').catch(() => null)]);
  if (!stable || !fixedNames.every(name => fixed[name])) {
    return reply.code(503).send('Waiting for remotes');
  }
  return 'ok';
});

app.get('/*', async (request, reply) => {
  reply.header('x-zephyr-origin', hostOrigin);
  const { pathname, search } = new URL(request.url, hostOrigin);
  if (/\.[a-z0-9]+$/i.test(pathname)) return reply.redirect(hostOrigin + pathname + search);

  const { cohort, bucket, percent, preview, setCookie } = chooseCohort(request.headers);
  if (setCookie) reply.header('set-cookie', setCookie);
  reply.header('cache-control', 'private, no-store');

  const [fixed, release] = await Promise.all([
    loadFixed(),
    getRelease(cohort).catch(error => {
      request.log.error(error, 'Product unavailable');
      return null;
    }),
  ]);
  const modules = { ...fixed, product: release?.product };
  const info: RenderInfo = {
    hostOrigin,
    origins,
    unavailable: names.filter(key => !modules[key]),
    runtime: process.env.RUNTIME_LABEL ?? `Fastify on Node.js ${process.version}`,
    cohort: release?.cohort ?? null,
    release: release?.label ?? 'unavailable',
    remoteOrigin: release?.origin ?? null,
    bucket,
    percent,
    preview,
  };

  const html = renderPage(<App info={info} modules={modules} />, reply);
  if (html === null) return reply;

  reply.header('x-zephyr-cohort', info.cohort ?? 'none');
  if (release) reply.header('x-zephyr-remote-origin', release.origin);
  request.log.info(
    { hostOrigin, cohort: info.cohort, remoteOrigin: info.remoteOrigin },
    'Page rendered'
  );

  // A literal < in serialized data could end the script element.
  const json = JSON.stringify(info).replace(/</g, '\\u003c');
  return reply
    .type('text/html')
    .send(
      template.replace(
        root,
        () =>
          `<div id="root">${html}</div><script id="${RENDER_INFO_ID}" type="application/json">${json}</script>`
      )
    );
});

await app.listen({ host: '0.0.0.0', port: Number(process.env.PORT ?? 7250) });
process.on('SIGTERM', () => app.close());
