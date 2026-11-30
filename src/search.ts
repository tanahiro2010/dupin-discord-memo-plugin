import type { Item, SearchContext } from 'dupin';
import { loadConfig } from './config.ts';
import { parseQuery } from './query.ts';
import { setupItem } from './views.ts';

const MAX_MESSAGE_LENGTH = 2000;

export async function search(query: string, _context: SearchContext): Promise<Item[]> {
	const parsed = parseQuery(query);
	if (parsed.type === 'setup') return [setupItem()];

	const config = await loadConfig();
	if (!config) {
		return [{
			title: 'Set up Discord Memo first',
			subtitle: 'Choose this row to save your Discord webhook URL',
			actions: [{ title: 'Configure webhook', run: 'openSetup' }],
		}];
	}

	if (parsed.message.length > MAX_MESSAGE_LENGTH) {
		return [{
			title: 'Memo is too long',
			subtitle: `Discord messages can be up to ${MAX_MESSAGE_LENGTH} characters.`,
		}];
	}

	return [{
		title: 'Send memo to Discord',
		subtitle: parsed.message,
		actions: [{ title: 'Send memo', run: 'sendMemo', data: { message: parsed.message } }],
	}];
}
