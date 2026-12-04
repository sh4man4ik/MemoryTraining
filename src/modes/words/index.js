export function createWordsMode(faker) {
	return {
		id: "words",
		t: "Words",
		desc: "Memorize random words.",
		unit: "Words",
		recordUnit: ["word", "words"],
		i: "type",
		c: "#8b5cf6",
		max: 100,
		def: 10,
		gen: (count) => {
			const words = new Set();

			while (words.size < count) {
				const word = faker.word.noun().toLowerCase();
				if (word.length >= 3 && word.length <= 10 && /^[a-z]+$/.test(word)) words.add(word);
			}

			return {
				kind: "type",
				items: [...words].map((word) => ({
					html: `<span class="w">${word}</span>`,
					prompt: "",
					ans: [word],
					ph: ["word"]
				}))
			};
		}
	};
}
