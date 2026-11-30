export type ParsedQuery = { type: 'setup' } | { type: 'memo'; message: string };

export function parseQuery(query: string): ParsedQuery {
	const input = query.trim();
	if (!input || input.toLowerCase() === 'setup') return { type: 'setup' };
	return { type: 'memo', message: input };
}
