<script lang="ts">
	// import data from '$lib/item_data.json';
	import { fly } from 'svelte/transition';

	type CharInfo = {
		CUID: string;
		Name: string;
		world: number;
	};

	let hunterId = $state('');
	let charaInfo: CharInfo | null = $state(null);
	let charaInfoFetchFailed = $state(false);
	let loadingChara = $state(false);

	const getCharaInfoFromHuterId = async (hunterId: string, world: number) => {
		const normalizedId = hunterId.replaceAll('-', ''); // ハイフンを削除して正規化
		const response = await fetch(`/api/searchplayer?hunterId=${normalizedId}&world=${world}`);
		const data = await response.json();
		return data.body;
	};

	type ItemRequest = {
		cuid: string;
		world: number;
		box: number;
		wearing: boolean;
	};

	type Item = {
		id: string;
		name: string;
		rarelity: number;
		element: string;
		category: number;
	};
	type ResponseItem = {
		body: Item[][];
	};

	async function retrieveItems(requests: ItemRequest[]) {
		const response = await fetch('/api/items', {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json'
			},
			body: JSON.stringify(requests)
		});

		if (!response.ok) {
			throw new Error('Failed to retrieve items');
		}

		const res: ResponseItem = await response.json();
		return res.body; // [アイテム配列1, アイテム配列2...]
	}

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

	const retrieveAndCountItems = async (charaInfo: CharInfo | null) => {
		if (!charaInfo) {
			return {};
		}

		const itemBox = 100;
		const equippedArmorBox = 20101;
		const auxUniversalBox = 20102;
		const auxArmorBox = 20105;
		const auxAccessoryBox = 20106;
		const requests = [
			{ cuid: charaInfo.CUID, world: charaInfo.world, box: itemBox, wearing: false }, // アイテムボックス
			{ cuid: charaInfo.CUID, world: charaInfo.world, box: 0, wearing: true }, // 装備中の武器
			{ cuid: charaInfo.CUID, world: charaInfo.world, box: equippedArmorBox, wearing: false }, // 装備中の防具アクセ
			{ cuid: charaInfo.CUID, world: charaInfo.world, box: auxUniversalBox, wearing: false }, // 補助枠(制限なし)
			{ cuid: charaInfo.CUID, world: charaInfo.world, box: auxArmorBox, wearing: false }, // 補助枠(防具)
			{ cuid: charaInfo.CUID, world: charaInfo.world, box: auxAccessoryBox, wearing: false } // 補助枠(アクセサリー)
		];
		const items = await retrieveItems(requests);

		return countItems(getItemNames(items.flat()));
	};

	let itemCountsPromise: Promise<Record<string, number>> = $derived(
		retrieveAndCountItems(charaInfo)
	);
</script>

<div class="mx-auto flex w-96 justify-center gap-4 py-4">
	<input
		type="text"
		placeholder="ハンターIDを入力"
		bind:value={hunterId}
		class="w-full rounded-lg border border-gray-300
         px-4 py-2 transition
         focus:ring-2 focus:ring-blue-500 focus:outline-none"
	/>
	<button
		class="btn preset-filled px-4"
		onclick={async () => {
			// 両サーバ試す
			const tryServers = async () => {
				for (const world of [9, 14]) {
					const charaInfo = await getCharaInfoFromHuterId(hunterId, world);

					if (charaInfo) {
						charaInfo['world'] = world;
						return charaInfo;
					}
				}

				return null;
			};

			loadingChara = true;
			charaInfo = await tryServers();
			loadingChara = false;

			if (!charaInfo) {
				charaInfoFetchFailed = true;
				return;
			}

			charaInfoFetchFailed = false;
			console.log(charaInfo.CUID);
		}}>アイテム取得</button
	>
</div>

<svelte:head>
	<link rel="icon" href="/favicon.ico" />
	<title>ログレスアイテムビューア</title>
</svelte:head>

<!-- <div>
	<button
		onclick={() => {
			// charaInfo = { CUID: '649365736492912552', Name: 'aaa', world: 9 };

			const temp = async () => {
				return countItems(getItemNames(data));
			};
			itemCountsPromise = temp();
		}}
	>
		テストボタン
	</button>
</div> -->

<div class="flex justify-center">
	{#if charaInfoFetchFailed}
		<p class="text-red-500">
			プレイヤー情報の取得に失敗しました。ハンターIDが間違っているかもしれません。
		</p>
	{/if}

	{#if loadingChara}
		<div class="w-96 animate-pulse space-y-4 card p-6">
			<div class="h-6 placeholder w-32"></div>
			<div class="h-4 placeholder w-24"></div>
		</div>
	{:else if charaInfo}
		<div
			class="w-80 card p-4 text-center transition-all duration-300
			       hover:scale-105 hover:shadow-xl"
			in:fly={{ y: 20, duration: 300 }}
		>
			<!-- 名前） -->
			<h2 class="text-2xl font-bold tracking-wide">
				{charaInfo.Name}
			</h2>

			<!-- サブ情報 -->
			<p class="mt-1 text-sm opacity-60">
				{charaInfo.world == 9 ? 'マンドラ' : 'キノポ'}サーバー
			</p>

			<!-- 区切り -->
			<div class="divider my-3"></div>
		</div>
	{/if}
</div>

<div class="px-20 py-4">
	{#await itemCountsPromise}
		<div class="flex justify-center py-4">
			<p class="text-xs opacity-50">装備データを解析中...</p>
		</div>
		<div class="space-y-2">
			{#each Array(8)}
				<div class="h-6 placeholder animate-pulse"></div>
			{/each}
		</div>
	{:then itemCounts}
		<table class="table caption-bottom">
			<tbody class="[&>tr]:hover:preset-tonal-primary">
				{#each Object.entries(itemCounts) as [item, count], i (item)}
					<tr in:fly|global={{ y: 10, duration: 80, delay: i * 30 }}>
						<td>{item}</td>
						<td class="text-right">{count}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	{/await}
</div>
