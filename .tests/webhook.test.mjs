import assert from 'node:assert/strict';
import test from 'node:test';
import { isWebhookUrl } from '../src/webhook.js';

test('accepts Discord webhook URLs', () => {
	assert.equal(isWebhookUrl('https://discord.com/api/webhooks/123456/token-value'), true);
	assert.equal(isWebhookUrl('https://discordapp.com/api/webhooks/123456/token-value'), true);
});

test('rejects URLs that are not Discord webhooks', () => {
	for (const value of [
		'http://discord.com/api/webhooks/123456/token-value',
		'https://example.com/api/webhooks/123456/token-value',
		'https://discord.com.evil.example/api/webhooks/123456/token-value',
		'https://user@discord.com/api/webhooks/123456/token-value',
		'https://discord.com/api/webhooks/not-a-number/token-value',
		'https://discord.com/api/webhooks/123456/token-value?wait=true',
	]) {
		assert.equal(isWebhookUrl(value), false, value);
	}
});
