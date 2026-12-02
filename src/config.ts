import type { DupinSDK } from '@dupin/framework'
import type { Json } from 'dupin'

const CONFIG_KEY = 'webhookUrl'

export async function loadWebhookUrl(sdk: DupinSDK): Promise<string | undefined> {
  let before: string | undefined
  for (;;) {
    const page = await sdk.storage.list({ limit: 200, ...(before && { before }) })
    for (const record of page.records) {
      const data = record.data
      if (!data || typeof data !== 'object' || Array.isArray(data)) continue
      const entry = data as Record<string, Json>
      if (entry.k === CONFIG_KEY && typeof entry.v === 'string') return entry.v
      // Read settings saved by the pre-framework extension so upgrades keep working.
      if (typeof entry.webhookUrl === 'string') return entry.webhookUrl
    }
    if (!page.next) return undefined
    before = page.next
  }
}

export async function saveWebhookUrl(sdk: DupinSDK, webhookUrl: string): Promise<void> {
  await sdk.storage.put({ k: CONFIG_KEY, v: webhookUrl }, { key: CONFIG_KEY })
}
