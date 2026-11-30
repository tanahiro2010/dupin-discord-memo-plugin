import type { ActionEffect, Json } from 'dupin';
import { loadConfig, saveConfig } from './config.ts';
import { postMemo } from './discord.ts';
import { getWebhookUrlError } from './webhook.js';

const MAX_MESSAGE_LENGTH = 2000;

function objectData(data: Json): Record<string, Json> | undefined {
	return data && typeof data === 'object' && !Array.isArray(data)
		? data as Record<string, Json>
		: undefined;
}

export const actions = {
	openSetup(): ActionEffect {
		return { type: 'push', view: 'setup', title: 'Discord Memo setup' };
	},

	async saveWebhook(data: Json): Promise<ActionEffect> {
		const webhookUrl = objectData(data)?.webhookUrl;
		if (typeof webhookUrl !== 'string') {
			return { type: 'fieldErrors', errors: { webhookUrl: 'Paste the full Discord webhook URL.' } };
		}

		const error = getWebhookUrlError(webhookUrl);
		if (error) return { type: 'fieldErrors', errors: { webhookUrl: error } };

		await saveConfig(webhookUrl.trim());
		return { type: 'pop', toast: 'Discord webhook saved.' };
	},

	async sendMemo(data: Json): Promise<ActionEffect> {
		const message = objectData(data)?.message;
		if (typeof message !== 'string' || !message.trim()) {
			return { type: 'toast', text: 'Type a memo to send.' };
		}
		if (message.length > MAX_MESSAGE_LENGTH) {
			return { type: 'toast', text: `Discord messages can be up to ${MAX_MESSAGE_LENGTH} characters.` };
		}

		const config = await loadConfig();
		if (!config) return { type: 'toast', text: 'Set up your Discord webhook first with “dis setup”.' };
		try {
			const status = await postMemo(config.webhookUrl, message);
			if (status < 200 || status >= 300) {
				return { type: 'toast', text: `Discord could not send the memo (HTTP ${status}).` };
			}
			return { type: 'hide' };
		} catch {
			return { type: 'toast', text: 'Could not reach Discord. Check the webhook URL and try again.' };
		}
	},
};
