import { norm } from "../shared.js";

const TYPES = ["cards", "images", "names", "intl", "numbers", "words"];

export function createMixedMode(modes, shuffle) {
	return {
		id: "mixed",
		t: "Training",
		desc: "Create associations between randomly changing cards, images, names, digits, and words.",
		unit: "Items",
		recordUnit: ["item", "items"],
		i: "shuffle",
		c: "#ec4899",
		max: 50,
		def: 20,
		gen: (count) => {
			const seen = new Map(TYPES.map((type) => [type, new Set()]));
			const items = [];

			while (items.length < count) {
				const type = TYPES[Math.floor(Math.random() * TYPES.length)];
				const mode = modes.find((item) => item.id === type);
				const generated = mode.gen(type === "numbers" ? 2 : 1);
				const source = generated.items[0];
				const key =
					type === "numbers"
						? source.ans?.[0]
						: type === "cards" || type === "images"
							? source.html
							: norm(source.ans?.[0] || source.html);

				if (seen.get(type).has(key)) continue;
				seen.get(type).add(key);
				items.push({
					type,
					html: source.html,
					kind: generated.kind,
					prompt: source.prompt,
					ans: source.ans,
					ph: source.ph,
					num: source.num,
					id: source.id,
					pool: generated.pool
				});
			}

			const imageItems = items.filter((item) => item.type === "images");
			if (imageItems.length) {
				const imagePool = shuffle(imageItems).map((item) => ({ id: item.id, pid: item.id, html: item.html }));
				imageItems.forEach((item) => {
					item.pool = imagePool;
					item.id = imagePool.findIndex((image) => image.html === item.html);
				});
			}

			return { kind: "mixed", items };
		}
	};
}
