import { generatePeople } from "./people.js";

export function createNamesMode(faker, shuffle) {
	return {
		id: "names",
		t: "Names",
		desc: "Memorize people's names.",
		unit: "Names",
		recordUnit: ["name", "names"],
		i: "user",
		c: "#2f9e44",
		max: 50,
		def: 10,
		gen: (count) => generatePeople(count, () => faker, shuffle)
	};
}
