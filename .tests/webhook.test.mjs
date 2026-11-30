import assert from 'node:assert/strict';
import test from 'node:test';
import { getWebhookUrlError, isWebhookUrl } from '../src/webhook.js';

test('accepts Discord webhook URLs', () => {
	assert.equal(isWebhookUrl('https://discord.com/api/webhooks/123456/token-value'), true);
	assert.equal(isWebhookUrl('https://discordapp.com/api/webhooks/123456/token-value'), true);
	assert.equal(isWebhookUrl('https://discord.com/api/webhooks/123456/token-value?wait=true'), true);
});

test('validates URLs in the Dupin runtime without a URL global', () => {
	const originalUrl = globalThis.URL;
	try {
		delete globalThis.URL;
		assert.equal(isWebhookUrl('https://discord.com/api/webhooks/123456/token-value'), true);
	} finally {
		globalThis.URL = originalUrl;
	}
});

test('rejects URLs that are not Discord webhooks', () => {
	for (const value of [
		'http://discord.com/api/webhooks/123456/token-value',
		'https://example.com/api/webhooks/123456/token-value',
		'https://discord.com.evil.example/api/webhooks/123456/token-value',
		'https://user@discord.com/api/webhooks/123456/token-value',
		'https://discord.com/api/webhooks/not-a-number/token-value',
	]) {
		assert.equal(isWebhookUrl(value), false, value);
	}
});

test('explains that the complete copied URL is required', () => {
	assert.equal(
		getWebhookUrlError('t0I8zVY4Rg_205iAGqA-token-value'),
		'Paste the full Discord webhook URL copied from Discord, including its https:// prefix.',
	);
});
