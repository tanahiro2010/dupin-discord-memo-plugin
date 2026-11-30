import { storage } from 'dupin';
import type { Json } from 'dupin';

const CONFIG_KEY = 'discord-webhook';

export interface DiscordMemoConfig {
	webhookUrl: string;
}

export async function loadConfig(): Promise<DiscordMemoConfig | undefined> {
	const { records } = await storage.list({ limit: 1 });
	const data = records[0]?.data;
	if (!data || typeof data !== 'object' || Array.isArray(data)) return undefined;

	const webhookUrl = (data as Record<string, Json>).webhookUrl;
	return typeof webhookUrl === 'string' ? { webhookUrl } : undefined;
}

export async function saveConfig(webhookUrl: string): Promise<void> {
	await storage.put({ webhookUrl }, { key: CONFIG_KEY });
}
