import { generatePeople } from "../names/people.js";

const FAKER_LOCALES = [
	"fakerDE",
	"fakerFR",
	"fakerES",
	"fakerIT",
	"fakerPL",
	"fakerTR",
	"fakerPT_BR",
	"fakerNL",
	"fakerSV",
	"fakerCS_CZ"
];

export function createInternationalNamesMode(fakerLibrary, shuffle) {
	const locales = FAKER_LOCALES.map((name) => fakerLibrary[name]).filter(Boolean);

	return {
		id: "intl",
		t: "International names",
		desc: "Memorize international names.",
		unit: "Names",
		recordUnit: ["name", "names"],
		i: "globe",
		c: "#0c9aa6",
		max: 50,
		def: 10,
		gen: (count) => generatePeople(count, () => locales[Math.floor(Math.random() * locales.length)], shuffle)
	};
}
