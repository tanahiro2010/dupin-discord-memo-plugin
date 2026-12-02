import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createTestClient } from '@dupin/framework/testing'
import extension from '../src/extension.ts'

const webhookUrl = 'https://discord.com/api/webhooks/123456789012345678/token-value?wait=true'

test('sets up a webhook and only sends a memo when its action is chosen', async () => {
  let request: { url: string; method?: string; body?: unknown } | undefined
  const client = createTestClient(extension, {
    http(url, init) {
      request = { url, method: init?.method, body: init?.body }
      return { status: 204 }
    },
  })

  const setupRows = await client.search('')
  assert.equal(setupRows[0]?.title, 'Set up Discord webhook')
  assert.equal(request, undefined)

  const page = await client.view({ name: 'setup_webhook' } as never)
  assert.partialDeepStrictEqual(page, { type: 'form', title: 'Discord Memo setup' })

  const globals = globalThis as unknown as { URL?: typeof URL }
  const originalUrl = globals.URL
  try {
    delete globals.URL
    assert.deepEqual(
      await client.run('setup_webhook_submit', { webhookUrl }),
      { type: 'pop', toast: 'Discord webhook saved' },
    )
  } finally {
    globals.URL = originalUrl
  }

  const rows = await client.search('remember this')
  assert.equal(rows[0]?.title, 'Send memo to Discord')
  assert.equal(request, undefined)

  assert.deepEqual(await client.run('send_memo', { message: 'remember this' }), { type: 'hide' })
  assert.deepEqual(request, {
    url: webhookUrl,
    method: 'POST',
    body: JSON.stringify({ content: 'remember this' }),
  })
})

test('shows a useful field error for a URL with an invalid webhook ID', async () => {
  const client = createTestClient(extension)
  assert.deepEqual(
    await client.run('setup_webhook_submit', {
      webhookUrl: 'https://discord.com/api/webhooks/not-a-number/token-value',
    }),
    {
      type: 'fieldErrors',
      errors: {
        webhookUrl: 'Use the full Discord URL: https://discord.com/api/webhooks/<ID>/<TOKEN>.',
      },
    },
  )
})

test('keeps using webhook settings saved by the previous extension version', async () => {
  let requestedUrl = ''
  const client = createTestClient(extension, {
    storage: [{ webhookUrl }],
    http(url) {
      requestedUrl = url
      return { status: 204 }
    },
  })

  assert.equal((await client.search('older memo'))[0]?.title, 'Send memo to Discord')
  assert.deepEqual(await client.run('send_memo', { message: 'older memo' }), { type: 'hide' })
  assert.equal(requestedUrl, webhookUrl)
})
