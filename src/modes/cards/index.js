const SUITS = ["spades", "hearts", "diamonds", "clubs"];
const RANKS = ["ace", "2", "3", "4", "5", "6", "7", "8", "9", "10", "jack", "queen", "king"];
const CARD_URL = "https://cdn.jsdelivr.net/gh/hayeah/playing-cards-assets@master/svg-cards/";

const cardHtml = (rank, suit) => `<img class="cimg" src="${CARD_URL}${rank}_of_${suit}.svg" alt="${rank} of ${suit}" />`;

export function createCardsMode(shuffle) {
	return {
		id: "cards",
		t: "Cards",
		desc: "Memorize playing cards.",
		unit: "Cards",
		recordUnit: ["card", "cards"],
		i: "spade",
		c: "#e5484d",
		max: 52,
		def: 10,
		gen: (count) => {
			const pool = [];
			SUITS.forEach((suit) => RANKS.forEach((rank) => pool.push({ html: cardHtml(rank, suit) })));
			return {
				kind: "pick",
				pool,
				items: shuffle(pool.map((_, index) => index))
					.slice(0, count)
					.map((id) => ({ id, html: pool[id].html }))
			};
		}
	};
}
