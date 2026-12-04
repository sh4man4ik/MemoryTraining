export function createNumbersMode() {
	return {
		id: "numbers",
		t: "Numbers",
		desc: "Memorize random digits shown in pairs.",
		unit: "Digits",
		recordUnit: ["digit", "digits"],
		i: "hash",
		c: "#3b82f6",
		max: 200,
		def: 10,
		gen: (count) => {
			const digits = Array.from({ length: count }, () => Math.floor(Math.random() * 10)).join("");
			const items = [];

			for (let index = 0; index < count; index += 2) {
				const value = digits.slice(index, index + 2);
				items.push({
					html: `<b>${value}</b>`,
					prompt: "",
					ans: [value],
					ph: [value.length === 2 ? "00" : "0"],
					num: value.length
				});
			}

			return { kind: "type", items };
		}
	};
}
