<script lang="ts">
	// import data from '$lib/item_data.json';

	const retrieveItems = async (cuid: string) => {
		const response = await fetch(`/api/items/${cuid}`);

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

<button
	onclick={async () => {
		const data = await retrieveItems('649365736492912552');

		console.log(data);
		console.log(countItems(getItemNames(data)));
	}}>アイテム数をカウント</button
>
