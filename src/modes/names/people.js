import { norm } from "../shared.js";

const PORTRAITS = [
	...Array.from({ length: 100 }, (_, index) => ["men", index]),
	...Array.from({ length: 100 }, (_, index) => ["women", index])
];

const portrait = (gender, index) => `https://randomuser.me/api/portraits/${gender}/${index}.jpg`;

export function generatePeople(count, pickFaker, shuffle) {
	const items = [];
	const seen = new Set();
	const faces = shuffle(PORTRAITS);

	while (items.length < count) {
		const [gender, index] = faces[items.length];
		const faker = pickFaker();
		const name = faker.person.firstName(gender === "men" ? "male" : "female");
		if (seen.has(norm(name))) continue;

		seen.add(norm(name));
		items.push({
			html: `<div class="person"><img src="${portrait(gender, index)}" alt="" /><b>${name}</b></div>`,
			prompt: `<img class="face" src="${portrait(gender, index)}" alt="" />`,
			ans: [name],
			ph: ["Name"]
		});
	}

	return { kind: "type", items };
}
