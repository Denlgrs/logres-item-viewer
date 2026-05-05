// src/routes/api/items/[cuid]/+server.ts
import { json } from '@sveltejs/kit';

export async function GET({ params }) {
	const cuid = params.slug;

	const urlPath = `/lfsapi/item/${cuid}`;
	const box = '100';

	const param = [{ x: 'c', b: box, a: '', t: '' }];

	const body = {
		x: JSON.stringify(param)
	};

	const domain = `https://api9-sp.mmo-logres.com:8443`;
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
