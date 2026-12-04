import { createCardsMode } from "./cards/index.js";
import { createImagesMode } from "./images/index.js";
import { createInternationalNamesMode } from "./international-names/index.js";
import { createLifeMode } from "./life/index.js";
import { createMixedMode } from "./mixed/index.js";
import { createNamesMode } from "./names/index.js";
import { createNumbersMode } from "./numbers/index.js";
import { createWordsMode } from "./words/index.js";
import { shuffle } from "./shared.js";

export function createModes(fakerLibrary, randomInt) {
	const modes = [
		createCardsMode(shuffle),
		createLifeMode(fakerLibrary.fakerEN, randomInt),
		createImagesMode(shuffle),
		createNamesMode(fakerLibrary.fakerEN, shuffle),
		createInternationalNamesMode(fakerLibrary, shuffle),
		createNumbersMode(),
		createWordsMode(fakerLibrary.fakerEN)
	];

	modes.push(createMixedMode(modes, shuffle));
	return modes;
}
