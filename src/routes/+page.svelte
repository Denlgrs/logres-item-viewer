<script lang="ts">
	// import data from '$lib/item_data.json';

	let hunterId = $state('');
	let name = $state('');
	let itemCounts: Record<string, number> = $state({});
	let charaInfoFetchFailed = $state(false);
	let loadingChara = $state(false);
	let loadingItems = $state(false);

	const getCharaInfoFromHuterId = async (hunterId: string, world: number) => {
		const normalizedId = hunterId.replaceAll('-', ''); // ハイフンを削除して正規化
		const response = await fetch(`/api/searchplayer?hunterId=${normalizedId}&world=${world}`);
		const data = await response.json();
		return data.body;
	};

	const retrieveItems = async (cuid: string, world: number) => {
		const response = await fetch(`/api/items?cuid=${cuid}&world=${world}`);

		if (!response.ok) {
			throw new Error('Failed to retrieve items');
		}

		return await response.json().then((res) => res.body);
	};

	const removeRarity = (itemName: string) => {
		// 最初のスペースの右側以降を取得
		// スペースがなければ、元の文字列を返す
		const index = itemName.indexOf(' ');
		if (index == -1) {
			return itemName;
		}

		return itemName.slice(index + 1);
	};

	const getItemNames = (data: { name: string }[]) => {
		return data.map((item: { name: string }) => removeRarity(item.name));
	};

	const countItems = (list: string[]) => {
		const result: Record<string, number> = {};

		for (const item of list) {
			if (!result[item]) {
				result[item] = 0;
			}

			result[item]++;
		}

		return result;
	};
</script>

<div>
	<input type="text" placeholder="ハンターIDを入力" bind:value={hunterId} />
	<button
		onclick={async () => {
			// 両サーバ試す
			const tryServers = async () => {
				for (const world of [9, 14]) {
					const charInfo = await getCharaInfoFromHuterId(hunterId, world);

					if (charInfo) {
						charInfo['world'] = world;
						return charInfo;
					}
				}

				return null;
			};

			loadingChara = true;
			const charInfo = await tryServers();
			loadingChara = false;

			if (!charInfo) {
				charaInfoFetchFailed = true;
				return;
			}

			charaInfoFetchFailed = false;
			console.log(charInfo.CUID);
			name = charInfo.Name;

			loadingItems = true;
			const items = await retrieveItems(charInfo.CUID, charInfo.world);
			itemCounts = countItems(getItemNames(items));
			loadingItems = false;
		}}>アイテム取得</button
	>
</div>

{#if charaInfoFetchFailed}
	<p>プレイヤー情報の取得に失敗しました。ハンターIDが間違っているかもしれません。</p>
{/if}

{#if loadingChara}
	<p>キャラクター情報取得中...</p>
{/if}
<p>{name}</p>

{#if loadingItems}
	<p>アイテム取得中...</p>
{/if}
<ul>
	{#each Object.entries(itemCounts) as [item, count] (item)}
		<li>{item}: {count}</li>
	{/each}
</ul>
