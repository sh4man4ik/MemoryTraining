const PHOTO_IDS = Array.from({ length: 90 }, (_, index) => index + 10)
	.filter((id) => id !== 86 && id !== 97)
	.slice(0, 80);

const photoHtml = (id) => `<img class="pimg" src="https://picsum.photos/id/${id}/300/300" alt="" />`;

export function createImagesMode(shuffle) {
	return {
		id: "images",
		t: "Images",
		desc: "Memorize random images.",
		unit: "Images",
		recordUnit: ["image", "images"],
		i: "image",
		c: "#f08c00",
		max: PHOTO_IDS.length,
		def: 10,
		gen: (count) => {
			const chosen = shuffle(PHOTO_IDS).slice(0, count);
			const pool = shuffle(chosen).map((id) => ({ pid: id, html: photoHtml(id) }));
			return {
				kind: "pick",
				pool,
				items: chosen.map((id) => ({ id: pool.findIndex((item) => item.pid === id), html: photoHtml(id) }))
			};
		}
	};
}
