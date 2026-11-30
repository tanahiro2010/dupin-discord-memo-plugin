const DISCORD_ORIGINS = new Set(['https://discord.com', 'https://discordapp.com']);

export function isWebhookUrl(value) {
	try {
		const url = new URL(value);
		return (
			url.protocol === 'https:' &&
			DISCORD_ORIGINS.has(url.origin) &&
			!url.username &&
			!url.password &&
			/^\/api\/webhooks\/\d+\/[^/]+\/?$/.test(url.pathname) &&
			!url.search &&
			!url.hash
		);
	} catch {
		return false;
	}
}
