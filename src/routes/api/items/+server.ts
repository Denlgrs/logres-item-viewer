// src/routes/api/items/[cuid]/+server.ts
import { sendPostRequest } from '$lib/request';

export async function GET({ url }) {
	const cuid = url.searchParams.get('cuid');
	const world = Number(url.searchParams.get('world'));

	const urlPath = `/lfsapi/item/${cuid}`;
	const box = '100';

	const param = [{ x: 'c', b: box, a: '', t: '' }];

	const body = {
		x: JSON.stringify(param)
	};

	return await sendPostRequest(urlPath, world, body);
}
