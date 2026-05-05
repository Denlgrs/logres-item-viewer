import { sendGetRequest } from '$lib/request';

export async function GET({ url }) {
	const hunterId = url.searchParams.get('hunterId');
	const world = Number(url.searchParams.get('world'));

	const urlPath = `/lfsapi/char/searchplayer/${hunterId}`;

	return await sendGetRequest(urlPath, world);
}
