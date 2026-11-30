const DISCORD_ORIGINS = new Set(['https://discord.com', 'https://discordapp.com']);

export function getWebhookUrlError(value) {
	const input = value.trim();
	if (!/^https:\/\//i.test(input)) {
		return 'Paste the full Discord webhook URL copied from Discord, including its https:// prefix.';
	}

	if (!isWebhookUrl(input)) {
		return 'Use the full Discord URL: https://discord.com/api/webhooks/<ID>/<TOKEN>.';
	}
	return undefined;
}

export function isWebhookUrl(value) {
	const input = value.trim();
	const match = /^https:\/\/([^/?#]+)(\/[^?#]*)(?:\?[^#]*)?$/i.exec(input);
	if (!match || /\s/.test(input)) return false;

	const authority = /^([^:]+)(?::(\d+))?$/.exec(match[1]);
	if (!authority) return false;

	const origin = `https://${authority[1].toLowerCase()}`;
	const port = authority[2];
	if (!DISCORD_ORIGINS.has(origin) || (port !== undefined && Number(port) !== 443)) return false;
	return /^\/api\/webhooks\/\d+\/[^/]+\/?$/.test(match[2]);
}
