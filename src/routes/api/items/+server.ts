import { json } from '@sveltejs/kit';
import { sendPostRequest } from '$lib/request.js';

type ItemRequest = {
	cuid: string;
	world: number;
	box: number;
	wearing: boolean;
};

export async function POST({ request }) {
	const requests: ItemRequest[] = await request.json();

	if (!requests.length) {
		return json({ body: [] });
	}

	// 今回は1つのcuid想定
	const { cuid, world } = requests[0];

	const urlPath = `/lfsapi/item/${cuid}`;

	const param = requests.map((r) => {
		if (r.wearing) {
			return { x: 'w', a: '', t: '', o: '' };
		}
		return { x: 'c', b: String(r.box), a: '', t: '' };
	});

	const body = {
		x: JSON.stringify(param)
	};

	return await sendPostRequest(urlPath, world, body);
}
