import type { FastifyReply } from 'fastify';
import type { ReactNode } from 'react';
import { renderToString } from 'react-dom/server';

export function renderPage(page: ReactNode, reply: FastifyReply) {
  try {
    return renderToString(page);
  } catch (error) {
    reply.log.error(error, 'Remote render failed');
    reply.code(502).type('text/plain').send('Storefront unavailable');
    return null;
  }
}
