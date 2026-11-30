import { http, storage } from 'dupin';
import type { ActionEffect, Form, Item, Json, SearchContext, ViewContext } from 'dupin';
import { isWebhookUrl } from './webhook.js';

const CONFIG_KEY = 'discord-webhook';
const MAX_MESSAGE_LENGTH = 2000;

type Config = { webhookUrl: string };

async function getConfig(): Promise<Config | undefined> {
	const { records } = await storage.list({ limit: 1 });
	const data = records[0]?.data;
	if (!data || typeof data !== 'object' || Array.isArray(data)) return undefined;
	const webhookUrl = (data as Record<string, Json>).webhookUrl;
	return typeof webhookUrl === 'string' ? { webhookUrl } : undefined;
}

function setupItem(): Item {
	return {
		title: 'Set up Discord webhook',
		subtitle: 'Choose to enter or change the webhook URL',
		actions: [{ title: 'Configure webhook', run: 'openSetup' }],
	};
}

function setupForm(_ctx: ViewContext): Form {
	return {
		type: 'form',
		title: 'Discord Memo setup',
		fields: [
			{
				type: 'text',
				id: 'webhookUrl',
				title: 'Discord webhook URL',
				required: true,
				placeholder: 'https://discord.com/api/webhooks/...',
			},
		],
		submit: 'saveWebhook',
		submitTitle: 'Save webhook',
	};
}

export async function search(query: string, _ctx: SearchContext): Promise<Item[]> {
	const input = query.trim();
	if (!input || input.toLowerCase() === 'setup') return [setupItem()];

	const config = await getConfig();
	if (!config) {
		return [{
			title: 'Set up Discord Memo first',
			subtitle: 'Choose this row to save your Discord webhook URL',
			actions: [{ title: 'Configure webhook', run: 'openSetup' }],
		}];
	}

	if (input.length > MAX_MESSAGE_LENGTH) {
		return [{ title: 'Memo is too long', subtitle: `Discord messages can be up to ${MAX_MESSAGE_LENGTH} characters.` }];
	}

	return [{
		title: 'Send memo to Discord',
		subtitle: input,
		actions: [{ title: 'Send memo', run: 'sendMemo', data: { message: input } }],
	}];
}

export const views = { setup: setupForm };

export const actions = {
	openSetup(): ActionEffect {
		return { type: 'push', view: 'setup', title: 'Discord Memo setup' };
	},

	async saveWebhook(data: Json): Promise<ActionEffect> {
		if (!data || typeof data !== 'object' || Array.isArray(data)) {
			return { type: 'toast', text: 'Enter a valid Discord webhook URL.' };
		}
		const webhookUrl = (data as Record<string, Json>).webhookUrl;
		if (typeof webhookUrl !== 'string' || !isWebhookUrl(webhookUrl)) {
			return { type: 'fieldErrors', errors: { webhookUrl: 'Enter a Discord webhook URL.' } };
		}

		await storage.put({ webhookUrl }, { key: CONFIG_KEY });
		return { type: 'pop', toast: 'Discord webhook saved.' };
	},

	async sendMemo(data: Json): Promise<ActionEffect> {
		const message = data && typeof data === 'object' && !Array.isArray(data)
			? (data as Record<string, Json>).message
			: undefined;
		if (typeof message !== 'string' || !message.trim()) {
			return { type: 'toast', text: 'Type a memo to send.' };
		}
		if (message.length > MAX_MESSAGE_LENGTH) {
			return { type: 'toast', text: `Discord messages can be up to ${MAX_MESSAGE_LENGTH} characters.` };
		}

		const config = await getConfig();
		if (!config) return { type: 'toast', text: 'Set up your Discord webhook first with “dis setup”.' };
		try {
			const response = await http.fetch(config.webhookUrl, {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({ content: message }),
			});
			if (!response.ok) return { type: 'toast', text: `Discord could not send the memo (HTTP ${response.status}).` };
			return { type: 'hide' };
		} catch {
			return { type: 'toast', text: 'Could not reach Discord. Check the webhook URL and try again.' };
		}
	},
};
