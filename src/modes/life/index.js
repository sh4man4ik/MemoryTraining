import { shuffle } from "../shared.js";

const EMAIL_DOMAINS = ["gmail.com", "outlook.com", "yahoo.com", "icloud.com", "proton.me"];
const WEBSITE_ROUTES = [
	["amazon.com", "orders"],
	["etsy.com", "orders"],
	["ebay.com", "itm"],
	["walmart.com", "orders"]
];
const POSTAL_DESTINATIONS = [
	["10001", "New York"],
	["SW1A 1AA", "London"],
	["75001", "Paris"],
	["10115", "Berlin"],
	["00100", "Helsinki"]
];
const STREETS = ["Oak St", "Pine Ave", "Maple Rd", "Cedar Ln", "Park Rd"];
const CITIES = ["Austin", "Boston", "Denver", "Miami", "Dublin", "Oslo"];

const TYPES = [
	{
		type: "phone",
		label: "Phone number",
		generate: (_faker, rnd) =>
			rnd(2)
				? `+1 202 555 ${String(100 + rnd(100)).padStart(4, "0")}`
				: `+44 7700 900${String(rnd(1000)).padStart(3, "0")}`
	},
	{
		type: "plate",
		label: "License plate",
		generate: (_faker, rnd) => {
			const letter = () => String.fromCharCode(65 + rnd(26));
			switch (rnd(3)) {
				case 0:
					return `${letter()}${letter()}${10 + rnd(90)} ${letter()}${letter()}${letter()}`;
				case 1:
					return `B ${letter()}${letter()} ${1000 + rnd(9000)}`;
				default:
					return `${letter()}${letter()}-${100 + rnd(900)}-${letter()}${letter()}`;
			}
		}
	},
	{
		type: "address",
		label: "Address",
		generate: (_faker, rnd) => {
			const extra = [`Apt ${1 + rnd(80)}`, `Code ${1000 + rnd(9000)}`, ""][rnd(3)];
			const street = STREETS[rnd(STREETS.length)];
			const city = CITIES[rnd(CITIES.length)];
			return `${10 + rnd(990)} ${street}, ${city}${extra ? `, ${extra}` : ""}`;
		}
	},
	{
		type: "date",
		label: "Date and time",
		generate: (_faker, rnd) => {
			const date = new Date(Date.now() + (1 + rnd(180)) * 86400000);
			date.setHours(9 + rnd(9), rnd(4) * 15, 0, 0);
			return `${String(date.getDate()).padStart(2, "0")}.${String(date.getMonth() + 1).padStart(2, "0")}.${date.getFullYear()} ${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
		}
	},
	{
		type: "email",
		label: "Email address",
		generate: (faker, rnd) => {
			const first = faker.person.firstName().toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 6);
			const last = faker.person.lastName().toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 6);
			return `${first}.${last}${10 + rnd(90)}@${EMAIL_DOMAINS[rnd(EMAIL_DOMAINS.length)]}`;
		}
	},
	{
		type: "postal",
		label: "Postal code and city",
		generate: (_faker, rnd) => POSTAL_DESTINATIONS[rnd(POSTAL_DESTINATIONS.length)].join(" ")
	},
	{
		type: "coordinates",
		label: "GPS coordinates",
		generate: (_faker, rnd) => {
			const places = [[59.437, 24.7536], [48.8566, 2.3522], [40.7128, -74.006], [35.6762, 139.6503], [55.7558, 37.6173]];
			const [lat, lon] = places[rnd(places.length)];
			const offset = () => (rnd(6001) - 3000) / 100000;
			return `${(lat + offset()).toFixed(4)}, ${(lon + offset()).toFixed(4)}`;
		}
	},
	{
		type: "handle",
		label: "Social media handle",
		generate: (faker, rnd) => {
			const name = faker.person.firstName().toLowerCase().replace(/[^a-z0-9_]/g, "").slice(0, 10) || "user";
			return `@${name}_${10 + rnd(90)}`;
		}
	},
	{
		type: "website",
		label: "Website address",
		generate: (_faker, rnd) => {
			const [domain, path] = WEBSITE_ROUTES[rnd(WEBSITE_ROUTES.length)];
			return `${domain}/${path}/${1000 + rnd(9000)}`;
		}
	}
];

export function createLifeItems(count, faker, rnd) {
	const order = [];
	while (order.length < count) order.push(...shuffle(TYPES));

	return order.slice(0, count).map(({ type, label, generate }) => {
		const value = generate(faker, rnd);
		return { type, label, html: value, ans: [value], ph: ["Type your answer"] };
	});
}

function parseDate(value) {
	const match = value.trim().match(
		/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})(?:[ T,]+(\d{1,2}):(\d{2}))?$|^(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T,]+(\d{1,2}):(\d{2}))?$/
	);
	if (!match) return null;

	const [, day, month, year, hour, minute, isoYear, isoMonth, isoDay, isoHour, isoMinute] = match;
	const [y, m, d, h, min] = isoYear
		? [Number(isoYear), Number(isoMonth), Number(isoDay), Number(isoHour || 0), Number(isoMinute || 0)]
		: [Number(year), Number(month), Number(day), Number(hour || 0), Number(minute || 0)];
	const date = new Date(y, m - 1, d, h, min);

	if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d || h > 23 || min > 59) return null;
	return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")} ${String(h).padStart(2, "0")}:${String(min).padStart(2, "0")}`;
}

function parseCoordinates(value) {
	const match = value.trim().match(/^(-?\d+(?:\.\d+)?)\s*[,;]\s*(-?\d+(?:\.\d+)?)$/);
	if (!match) return null;

	const lat = Number(match[1]);
	const lon = Number(match[2]);
	return Math.abs(lat) <= 90 && Math.abs(lon) <= 180 ? [lat, lon] : null;
}

export function lifeAnswerMatches(type, expected, answer) {
	const clean = (value) => value.trim().toLowerCase().replace(/\s+/g, " ");
	switch (type) {
		case "phone":
			return expected.replace(/\D/g, "") === answer.replace(/\D/g, "");
		case "plate":
			return expected.replace(/[^a-z0-9]/gi, "").toLowerCase() === answer.replace(/[^a-z0-9]/gi, "").toLowerCase();
		case "date":
			return parseDate(expected) === parseDate(answer);
		case "email":
		case "handle":
			return clean(expected) === clean(answer);
		case "postal":
			return expected.replace(/[\s-]/g, "").toLowerCase() === answer.replace(/[\s-]/g, "").toLowerCase();
		case "coordinates": {
			const a = parseCoordinates(expected);
			const b = parseCoordinates(answer);
			return !!a && !!b && a[0] === b[0] && a[1] === b[1];
		}
		case "website":
			return (
				clean(expected).replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/$/, "") ===
				clean(answer).replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/$/, "")
			);
		default:
			return clean(expected) === clean(answer);
	}
}

const escapeHtml = (value) =>
	String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);

export const lifeContentHtml = (item) =>
	`<span class="life-label">${escapeHtml(item.label)}</span><code>${escapeHtml(item.html)}</code>`;

export const lifeMemoryHtml = (item) => `<div class="life-card">${lifeContentHtml(item)}</div>`;

export const lifeRecallPromptHtml = (item) =>
	`<b>${escapeHtml(item.label)}</b>`;

export function lifeResult(item, answer) {
	const expected = item.ans[0];
	const correct = lifeAnswerMatches(item.type, expected, answer);
	const hasAnswer = answer.trim().length > 0;
	const enteredHtml = hasAnswer ? escapeHtml(answer) : '<span class="life-empty">—</span>';
	const correctHtml = correct ? "" : `<small>correct: ${escapeHtml(expected)}</small>`;
	const html = `<div class="res life-result ${correct ? "ok" : "bad"}"><div class="pr">${lifeRecallPromptHtml(item)}</div>
		<div class="v"><span class="life-typed">${enteredHtml}</span>${correctHtml}</div></div>`;

	return { correct, html };
}

export function createLifeMode(faker, rnd) {
	return {
		id: "life",
		t: "Life",
		desc: "Memorize everyday details like phone numbers, addresses, and dates.",
		unit: "Items",
		recordUnit: ["item", "items"],
		i: "briefcase",
		c: "#14b8a6",
		max: 100,
		def: 10,
		gen: (count) => ({ kind: "type", items: createLifeItems(count, faker, rnd) })
	};
}
