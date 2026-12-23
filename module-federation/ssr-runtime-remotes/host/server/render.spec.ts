import { test, expect } from '@playwright/test';
import Fastify from 'fastify';
import { createElement } from 'react';
import { renderPage } from './render';

test('a remote that throws during SSR returns 502 without exposing the error', async () => {
  function BrokenRemote(): never {
    throw new Error('private failure details');
  }
  const app = Fastify();
  app.get('/', (_request, reply) => renderPage(createElement(BrokenRemote), reply) ?? reply);
  try {
    const response = await app.inject('/');
    expect(response.statusCode).toBe(502);
    expect(response.body).toBe('Storefront unavailable');
  } finally {
    await app.close();
  }
});
