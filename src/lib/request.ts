import { json } from '@sveltejs/kit';

export async function sendPostRequest(
	urlPath: string,
	world: number,
	body: Record<string, string>
) {
	const domain = `https://api${world}-sp.mmo-logres.com:8443`;
	const url = domain + urlPath;

	const res = await fetch(url, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/x-www-form-urlencoded'
		},
		body: new URLSearchParams(body)
	});

	if (!res.ok) {
		return json({ error: res.status }, { status: res.status });
	}

	const data = await res.json();

	return json({
		body: data?.[0]?.body ?? null
	});
}

export async function sendGetRequest(urlPath: string, world: number) {
	const domain = `https://api${world}-sp.mmo-logres.com:8443`;
	const url = domain + urlPath;

	const res = await fetch(url, { method: 'GET' });

	if (!res.ok) {
		return json({ error: res.status }, { status: res.status });
	}

	const data = await res.json();

	return json({
		body: data?.[0] ?? null
	});
}
