import type { Form, Item, ViewContext } from 'dupin';

function setupForm(_context: ViewContext): Form {
	return {
		type: 'form',
		title: 'Discord Memo setup',
		fields: [
			{
				type: 'text',
				id: 'webhookUrl',
				title: 'Full Discord webhook URL',
				required: true,
				placeholder: 'https://discord.com/api/webhooks/ID/TOKEN',
			},
		],
		submit: 'saveWebhook',
		submitTitle: 'Save webhook',
	};
}

export function setupItem(): Item {
	return {
		title: 'Set up Discord webhook',
		subtitle: 'Paste the full webhook URL copied from Discord',
		actions: [{ title: 'Configure webhook', run: 'openSetup' }],
	};
}

export const views = { setup: setupForm };
