import { http } from 'dupin';

export async function postMemo(webhookUrl: string, message: string): Promise<number> {
	const response = await http.fetch(webhookUrl, {
		method: 'POST',
		headers: { 'content-type': 'application/json' },
		body: JSON.stringify({ content: message }),
	});
	return response.status;
}
