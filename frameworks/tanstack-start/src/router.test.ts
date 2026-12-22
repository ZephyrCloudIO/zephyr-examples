import { createMemoryHistory } from '@tanstack/react-router'
import { expect, test } from 'vitest'
import { getRouter } from './router'

test('server requests have separate routers and resolve the home route', async () => {
  const router = getRouter()
  expect(getRouter()).not.toBe(router)
  router.update({ history: createMemoryHistory({ initialEntries: ['/'] }) })
  await router.load()
  expect(router.state.matches.map(match => match.routeId)).toEqual(['__root__', '/'])
})
