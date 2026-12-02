import {
  defineAction,
  defineExtension,
  defineForm,
  defineStorage,
  hide,
  pop,
  row,
  toast,
} from '@dupin/framework'
import { loadWebhookUrl, saveWebhookUrl } from './config.ts'
import { isDiscordWebhookUrl, webhookUrlError } from './webhook.ts'

const MAX_MESSAGE_LENGTH = 2000
const webhookStorage = defineStorage<{ webhookUrl: string }>()

const setupWebhook = defineForm({
  name: 'setup_webhook',
  title: 'Discord Memo setup',
  fields: {
    webhookUrl: {
      type: 'text',
      title: 'Full Discord webhook URL',
      required: true,
      placeholder: 'https://discord.com/api/webhooks/<ID>/<TOKEN>',
    },
  },
  async submit({ values, sdk }) {
    const error = webhookUrlError(values.webhookUrl)
    if (error) return { type: 'fieldErrors', errors: { webhookUrl: error } }
    await saveWebhookUrl(sdk, values.webhookUrl.trim())
    return pop('Discord webhook saved')
  },
})

const sendMemo = defineAction({
  name: 'send_memo',
  title: 'Send memo',
  input: { message: { type: 'string', required: true } },
  async run({ input, sdk }) {
    if (!input.message.trim()) return toast('Type a memo to send.')
    if (input.message.length > MAX_MESSAGE_LENGTH) {
      return toast(`Discord messages can be up to ${MAX_MESSAGE_LENGTH} characters.`)
    }

    const webhookUrl = await loadWebhookUrl(sdk)
    if (!webhookUrl || !isDiscordWebhookUrl(webhookUrl)) {
      return toast('Set up a valid Discord webhook first with “dis setup”.')
    }

    try {
      const response = await sdk.http.fetch(webhookUrl, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ content: input.message }),
      })
      if (!response.ok) return toast(`Discord could not send the memo (HTTP ${response.status}).`)
      return hide()
    } catch {
      return toast('Could not reach Discord. Check the webhook URL and try again.')
    }
  },
})

export default defineExtension({
  name: 'discord-memo',
  storage: webhookStorage,
  forms: [setupWebhook],
  actions: [sendMemo],
  async search({ query, storage, sdk }) {
    const input = query.trim()
    if (!input || input.toLowerCase() === 'setup') {
      return [row({
        title: 'Set up Discord webhook',
        subtitle: 'Paste the full webhook URL copied from Discord',
        actions: [setupWebhook.push({})],
      })]
    }

    const webhookUrl = await storage?.get('webhookUrl') ?? await loadWebhookUrl(sdk)
    if (!webhookUrl) {
      return [row({
        title: 'Set up Discord Memo first',
        subtitle: 'Choose this row to save your Discord webhook URL',
        actions: [setupWebhook.push({})],
      })]
    }
    if (input.length > MAX_MESSAGE_LENGTH) {
      return [row({
        title: 'Memo is too long',
        subtitle: `Discord messages can be up to ${MAX_MESSAGE_LENGTH} characters.`,
      })]
    }
    return [row({
      title: 'Send memo to Discord',
      subtitle: input,
      actions: [sendMemo.with({ message: input })],
    })]
  },
})
