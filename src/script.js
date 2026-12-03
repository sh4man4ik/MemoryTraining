import * as F from "https://cdn.jsdelivr.net/npm/@faker-js/faker@8.4.1/+esm";

const fakerEN = F.fakerEN;
const $ = (s) => document.querySelector(s);
const rnd = (n) => Math.floor(Math.random() * n);
const shuffle = (a) => {
	a = [...a];
	for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1);[a[i], a[j]] = [a[j], a[i]]; }
	return a;
};
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { return; } };
const norm = (s) =>
	String(s).toLowerCase().replace(/ł/g, "l").replace(/ı/g, "i").replace(/ø/g, "o").replace(/đ/g, "d").replace(/ß/g, "ss").replace(/æ/g, "ae")
		.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zа-яё0-9]/g, "");
const icons = () => window.lucide?.createIcons();

const SUITS = ["spades", "hearts", "diamonds", "clubs"];
const RANKS = ["ace", "2", "3", "4", "5", "6", "7", "8", "9", "10", "jack", "queen", "king"];
const CARD_URL = "https://cdn.jsdelivr.net/gh/hayeah/playing-cards-assets@master/svg-cards/";
const cardHtml = (r, s) => `<img class="cimg" src="${CARD_URL}${r}_of_${s}.svg" alt="${r} of ${s}" />`;

const PHOTO_IDS = Array.from({ length: 90 }, (_, i) => i + 10).filter((i) => i !== 86 && i !== 97).slice(0, 80);
const photoHtml = (id) => `<img class="pimg" src="https://picsum.photos/id/${id}/300/300" alt="" />`;

const INTL = ["fakerDE", "fakerFR", "fakerES", "fakerIT", "fakerPL", "fakerTR", "fakerPT_BR", "fakerNL", "fakerSV", "fakerCS_CZ"].map((k) => F[k]).filter(Boolean);
const PORTRAITS = [...Array.from({ length: 100 }, (_, i) => ["men", i]), ...Array.from({ length: 100 }, (_, i) => ["women", i])];
const portrait = (g, i) => `https://randomuser.me/api/portraits/${g}/${i}.jpg`;

function people(n, pickFaker) {
	const items = [], seen = new Set(), faces = shuffle(PORTRAITS);
	while (items.length < n) {
		const [g, i] = faces[items.length];
		const f = pickFaker();
		const a = f.person.firstName(g === "men" ? "male" : "female");
		if (seen.has(norm(a))) continue;
		seen.add(norm(a));
		items.push({
			html: `<div class="person"><img src="${portrait(g, i)}" alt="" /><b>${a}</b></div>`,
			prompt: `<img class="face" src="${portrait(g, i)}" alt="" />`,
			ans: [a], ph: ["Name"],
		});
	}
	return { kind: "type", items };
}

const MODES = [
	{
		id: "cards", t: "Cards", i: "spade", c: "#e5484d", max: 52, def: 10,
		gen: (n) => {
			const pool = [];
			SUITS.forEach((s) => RANKS.forEach((r) => pool.push({ html: cardHtml(r, s) })));
			return { kind: "pick", pool, items: shuffle(pool.map((_, i) => i)).slice(0, n).map((id) => ({ id, html: pool[id].html })) };
		}
	},
	{
		id: "images", t: "Images", i: "image", c: "#f08c00", max: PHOTO_IDS.length, def: 10,
		gen: (n) => {
			const chosen = shuffle(PHOTO_IDS).slice(0, n);
			const pool = shuffle(chosen).map((id) => ({ pid: id, html: photoHtml(id) }));
			return { kind: "pick", pool, items: chosen.map((id) => ({ id: pool.findIndex((p) => p.pid === id), html: photoHtml(id) })) };
		}
	},
	{ id: "names", t: "Names", i: "user", c: "#2f9e44", max: 50, def: 10, gen: (n) => people(n, () => fakerEN) },
	{ id: "intl", t: "International names", i: "globe", c: "#0c9aa6", max: 50, def: 10, gen: (n) => people(n, () => INTL[rnd(INTL.length)]) },
	{
		id: "numbers", t: "Numbers", i: "hash", c: "#3b82f6", max: 200, def: 10,
		gen: (n) => {
			const digits = Array.from({ length: n }, () => rnd(10)).join("");
			const items = [];
			for (let i = 0; i < n; i += 2) {
				const v = digits.slice(i, i + 2);
				items.push({ html: `<b>${v}</b>`, prompt: "", ans: [v], ph: [v.length === 2 ? "00" : "0"], num: v.length });
			}
			return { kind: "type", items };
		}
	},
	{
		id: "words", t: "Words", i: "type", c: "#8b5cf6", max: 100, def: 10,
		gen: (n) => {
			const set = new Set();
			while (set.size < n) { const w = fakerEN.word.noun().toLowerCase(); if (w.length >= 3 && w.length <= 10 && /^[a-z]+$/.test(w)) set.add(w); }
			return { kind: "type", items: [...set].map((w) => ({ html: `<span class="w">${w}</span>`, prompt: "", ans: [w], ph: ["word"] })) };
		}
	},
	{
		id: "mixed", t: "Training", i: "shuffle", c: "#ec4899", max: 50, def: 20,
		gen: (n) => {
			const types = ["cards", "images", "names", "intl", "numbers", "words"];
			const seen = new Map(types.map((id) => [id, new Set()]));
			const items = [];
			while (items.length < n) {
				const type = types[rnd(types.length)];
				const mode = MODES.find((m) => m.id === type);
				let generated;
				if (type === "numbers") generated = mode.gen(2);
				else generated = mode.gen(1);
				const source = generated.items[0];
				const key = type === "numbers" ? source.ans?.[0]
					: type === "cards" || type === "images" ? source.html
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
					pool: generated.pool,
				});
			}
			const imageItems = items.filter((it) => it.type === "images");
			if (imageItems.length) {
				const imagePool = shuffle(imageItems).map((it) => ({ id: it.id, pid: it.id, html: it.html }));
				imageItems.forEach((it) => {
					it.pool = imagePool;
					it.id = imagePool.findIndex((p) => p.html === it.html);
				});
			}
			return { kind: "mixed", items };
		}
	},
];

const DESC = {
	cards: "Memorize playing cards.",
	images: "Memorize random images.",
	names: "Memorize people's names.",
	intl: "Memorize international names.",
	numbers: "Memorize random digits shown in pairs.",
	words: "Memorize random words.",
	mixed: "Create associations between randomly changing cards, images, names, digits, and words.",
};
const UNIT = { cards: "Cards", images: "Images", names: "Names", intl: "Names", numbers: "Digits", words: "Words", mixed: "Items" };
const DEFAULT_TIMES = { prep: 10, mem: 90, rec: 60, interval: 10 };
const clampInt = (v, min, max, d) => {
	const n = parseInt(v);
	return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : d;
};
function getSettings(m) {
	const s = load("mt_settings_" + m.id, null) || {};
	return {
		n: clampInt(s.n, 1, m.max, m.def),
		prep: clampInt(s.prep, 0, 3600, DEFAULT_TIMES.prep),
		mem: clampInt(s.mem, 0, 3600, DEFAULT_TIMES.mem),
		rec: clampInt(s.rec, 0, 3600, DEFAULT_TIMES.rec),
		interval: clampInt(s.interval, 1, 3600, DEFAULT_TIMES.interval),
	};
}
const TIME_FIELDS = [
	["prep", "Preparation time", "Rest before memorizing and before recall"],
	["mem", "Memorization time", "0 = no limit"],
	["rec", "Recall time", "0 = no limit"],
];

function renderMenu() {
	$("#menu").innerHTML = MODES.map((m) => `<button class="tile" style="--c:${m.c}" data-id="${m.id}"><span class="ico"><span class="wm"><i data-lucide="${m.i}"></i></span><i data-lucide="${m.i}"></i></span><b>${m.t}</b><small>${DESC[m.id]}</small>${m.id === "mixed" ? "" : recFoot(m.id)}</button>`).join("");
	icons();
}
$("#menu").onclick = (e) => { const b = e.target.closest(".tile"); if (b) openSetup(MODES.find((m) => m.id === b.dataset.id)); };

function showView(v) {
	["menu", "setup", "play"].forEach((id) => ($("#" + id).hidden = id !== v));
	document.querySelector("header").hidden = v !== "menu";
	document.querySelector("footer").hidden = v === "play";
	if (v === "menu") renderMenu();
	window.scrollTo(0, 0);
}

const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

const REC_UNIT = { cards: ["card", "cards"], images: ["image", "images"], names: ["name", "names"], intl: ["name", "names"], numbers: ["digit", "digits"], words: ["word", "words"], mixed: ["item", "items"] };
const dur = (s) => (s < 60 ? `${s} sec` : fmt(s));
const getRecord = (id) => {
	const r = load("mt_record_" + id, null);
	return r && Number.isFinite(r.n) && Number.isFinite(r.t) && r.n > 0 ? r : null;
};
const isBetter = (a, b) => a.n > b.n || (a.n === b.n && a.t < b.t);
const recText = (id, r) => `${r.n} ${REC_UNIT[id][r.n === 1 ? 0 : 1]} in ${dur(r.t)}`;
const recChip = (id) => {
	const r = getRecord(id);
	return `<span class="rec"><i data-lucide="trophy"></i>${r ? `Record: ${recText(id, r)}` : "No record set yet"}</span>`;
};

const recFoot = (id) => {
	const r = getRecord(id);
	return `<span class="rec-foot${r ? "" : " none"}"><i data-lucide="trophy"></i><span><em>Personal record</em><strong>${r ? recText(id, r) : "No record set yet"}</strong></span></span>`;
};

const STEP = { prep: 5, mem: 10, rec: 10 };
const ctl = (attrs, v, step, min, max, unit = "") =>
	`<div class="ctl"><button class="step" type="button" data-d="-${step}" data-min="${min}" data-max="${max}" aria-label="Decrease">−</button>` +
	`<input ${attrs} type="text" inputmode="numeric" pattern="[0-9]*" maxlength="4" value="${v}" />` +
	`<button class="step" type="button" data-d="${step}" data-min="${min}" data-max="${max}" aria-label="Increase">+</button>${unit ? `<span>${unit}</span>` : ""}</div>`;

function openSetup(m) {
	const st = getSettings(m);
	const count = st.n;
	const el = $("#setup");
	el.innerHTML = `<div class="panel setup" style="--c:${m.c}">
		<div class="hero"><span class="ico"><i data-lucide="${m.i}"></i></span><div><h2>${m.t}</h2><p>${DESC[m.id]}</p>${m.id === "mixed" ? "" : recChip(m.id)}</div></div>
		${m.id === "mixed"
			? `<div class="srow"><div><b>Preparation time</b><small>Rest before the first item</small></div>
				${ctl('data-t="prep"', st.prep, STEP.prep, 0, 3600, "seconds")}</div>
				<div class="srow"><div><b>Item interval</b><small>Time each item stays on screen</small></div>
				${ctl('data-t="interval"', st.interval, 1, 1, 3600, "seconds")}</div>`
			: `<div class="srow"><div><b>${UNIT[m.id]} to memorize</b><small>Up to ${m.max}${m.id === "numbers" ? ", shown in pairs" : ""}</small></div>
				${ctl('id="n"', count, 1, 1, m.max)}</div>
				${TIME_FIELDS.map(([k, l, h]) => `<div class="srow"><div><b>${l}</b><small>${h}</small></div>
				${ctl(`data-t="${k}"`, st[k], STEP[k], 0, 3600, "seconds")}</div>`).join("")}`}
		<div class="flow" id="flow"></div>
		<div class="row-btns"><button class="btn main" id="go">Start</button><button class="btn" id="back">Back</button></div>
	</div>`;
	showView("setup");
	icons();
	const read = () => {
		const t = {};
		el.querySelectorAll("[data-t]").forEach((i) => (t[i.dataset.t] = Math.max(0, parseInt(i.value) || 0)));
		return t;
	};
	const flow = () => {
		const t = read(), f = (s) => (s ? fmt(s) : "no limit");
		const items = [["Preparation", f(t.prep).replace("no limit", "skipped")]];
		if (m.id === "mixed") items.push(["Item interval", `${t.interval || DEFAULT_TIMES.interval} sec`]);
		else items.push(["Memorization", f(t.mem)], ["Preparation", f(t.prep).replace("no limit", "skipped")], ["Recall", f(t.rec)]);
		$("#flow").innerHTML = items
			.map(([l, v], i) => `${i ? "<i>›</i>" : ""}<span>${l} <b>${v}</b></span>`).join("");
	};
	flow();
	el.onclick = (e) => {
		const b = e.target.closest(".step");
		if (!b) return;
		const i = b.parentElement.querySelector("input");
		i.value = Math.min(+b.dataset.max, Math.max(+b.dataset.min, (parseInt(i.value) || 0) + +b.dataset.d));
		flow();
	};
	el.oninput = (e) => {
		if (e.target.tagName === "INPUT") e.target.value = e.target.value.replace(/\D/g, "");
		flow();
	};
	el.onfocusin = (e) => {
		const t = e.target;
		if (t.tagName === "INPUT") setTimeout(() => t.select(), 0);
	};
	$("#back").onclick = () => showView("menu");
	const go = () => {
		const n = m.id === "mixed" ? m.def : Math.max(1, Math.min(m.max, parseInt($("#n").value) || m.def));
		const times = read();
		save("mt_settings_" + m.id, { n, ...times });
		start(m, n, times);
	};
	$("#go").onclick = go;
	el.onkeydown = (e) => e.key === "Enter" && go();
}

let G = null;
const PHASES = [
	{ k: "prep", label: "Starts in", skip: "Start now" },
	{ k: "mem", label: "Memorization ends in", skip: "Finished" },
	{ k: "prep", label: "Recall starts in", skip: "Start now" },
	{ k: "rec", label: "Recall ends in", skip: "Finished" },
];

function preload(d) {
	const urls = new Set();
	[...d.items, ...(d.pool || [])].forEach((it) => {
		const m = /src="([^"]+)"/.exec(it.html || "");
		if (m) urls.add(m[1]);
	});
	urls.forEach((u) => { const im = new Image(); im.src = u; });
}

function start(m, n, times) {
	G = { m, n, times, data: m.gen(n), timer: null, itemTimer: null, idx: 0, stage: "", memStart: 0, memTime: 0 };
	preload(G.data);
	showView("play");
	phase(0);
}

function step(d) {
	const n = G.data.items.length;
	G.idx = Math.min(n - 1, Math.max(0, G.idx + d));
	drawViewer();
}

document.addEventListener("keydown", (e) => {
	if (!G || G.stage !== "mem") return;
	if (G.m.id === "mixed") return;
	if (e.key === "ArrowRight") step(1);
	if (e.key === "ArrowLeft") step(-1);
});

function drawViewer() {
	const { items } = G.data, i = G.idx, id = G.m.id, n = items.length;
	const mini = (it, j, on) => `<button class="mini${on ? " on" : ""}" data-j="${j}">${it.html}</button>`;
	$("#body").innerHTML = `<div class="viewer ${id}">
		<div class="side l">${items.slice(0, i).map((it, j) => mini(it, j)).join("")}</div>
		<div class="cur">${items[i].html}</div>
		<div class="side r">${items.slice(i + 1).map((it, k) => mini(it, i + 1 + k)).join("")}</div>
		<div class="foot">
			<div class="count">${i + 1} / ${n}</div>
			<div class="nav">
				<button class="nb" data-a="first" aria-label="First"><i data-lucide="skip-back"></i></button>
				<button class="nb" data-a="-1" aria-label="Previous"><i data-lucide="chevron-left"></i></button>
				<button class="nb" data-a="1" aria-label="Next"><i data-lucide="chevron-right"></i></button>
			</div>
		</div>
		<div class="all ${id}">${items.map((it, j) => mini(it, j, j === i)).join("")}</div>
	</div>`;
	icons();
	const left = $(".side.l");
	left.scrollTop = left.scrollHeight;
	const all = $(".all"), on = all.querySelector(".on");
	if (all.offsetParent && on) all.scrollTop = on.offsetTop - all.clientHeight / 2 + on.offsetHeight / 2;
}

function drawMixedViewer() {
	const it = G.data.items[G.idx];
	$("#body").innerHTML = `<div class="mixed-viewer">
		<div class="mixed-current ${it.type}">${it.html}</div>
	</div>`;
	icons();
}

function finishMixed() {
	clearInterval(G.timer);
	clearInterval(G.itemTimer);
	G.stage = "";
	const m = G.m;
	$("#play").innerHTML = `<div class="panel run mixed-run" style="--c:${m.c}">
		<div class="mixed-complete">
			<span class="ico"><i data-lucide="${m.i}"></i></span>
			<h2>Training finished</h2>
			<p>Ready to create another association chain?</p>
			<div class="row-btns"><button class="btn main" id="again">Train again</button><button class="btn" id="menu-btn">Menu</button></div>
		</div>
	</div>`;
	icons();
	$("#again").onclick = () => openSetup(m);
	$("#menu-btn").onclick = () => showView("menu");
}

function phase(k) {
	clearInterval(G.timer);
	clearInterval(G.itemTimer);
	if (G.stage === "mem" && G.memStart) {
		G.memTime = Math.max(1, Math.round((Date.now() - G.memStart) / 1000));
		G.memStart = 0;
	}
	G.stage = "";
	if (k === 4) { collect(); return results(); }
	const p = PHASES[k], m = G.m;
	const sec = m.id === "mixed" && p.k === "mem" ? 0 : G.times[p.k];
	if (sec <= 0 && p.k === "prep") return phase(k + 1);

	$("#play").innerHTML = `<div class="panel run${m.id === "mixed" ? " mixed-run" : ""}" style="--c:${m.c}">
		<div class="bar"><b class="ttl">${m.t}</b><span class="tl">${m.id === "mixed" ? (k === 0 ? "Starts in" : "Training continues") : p.label} ${m.id === "mixed" && k === 1 ? "" : `<span class="t" id="tm">${sec ? fmt(sec) : "∞"}</span>`}</span>
		<button class="btn main" id="skip">${m.id === "mixed" && k === 1 ? "Finish" : p.skip}</button></div>
		<div id="body">${p.k === "prep" ? `<div class="big">${m.id === "mixed" ? "Training starts soon" : k === 0 ? "Memorization starts soon" : "Recall starts soon"}</div>` : ""}</div></div>`;
	$("#skip").onclick = () => m.id === "mixed" && p.k === "mem" ? finishMixed() : phase(k + 1);
	const body = $("#body");
	if (p.k === "mem") {
		G.idx = 0;
		G.stage = "mem";
		G.memStart = Date.now();
		if (G.m.id === "mixed") {
			drawMixedViewer();
			const interval = G.times.interval || DEFAULT_TIMES.interval;
			G.itemTimer = setInterval(() => {
				G.idx = (G.idx + 1) % G.data.items.length;
				drawMixedViewer();
			}, interval * 1000);
		} else {
			drawViewer();
			body.onclick = (e) => {
				const b = e.target.closest("[data-j],[data-a]");
				if (!b) return;
				if (b.dataset.j) { G.idx = +b.dataset.j; drawViewer(); }
				else if (b.dataset.a === "first") { G.idx = 0; drawViewer(); }
				else step(+b.dataset.a);
			};
			let sx = 0, sy = 0;
			body.ontouchstart = (e) => { sx = e.changedTouches[0].clientX; sy = e.changedTouches[0].clientY; };
			body.ontouchend = (e) => {
				const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
				if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1);
			};
		}
	}
	if (p.k === "rec") drawRecall();
	if (sec > 0) {
		const end = Date.now() + sec * 1000;
		G.timer = setInterval(() => {
			const left = Math.ceil((end - Date.now()) / 1000);
			if (left <= 0) return phase(k + 1);
			$("#tm").textContent = fmt(left);
		}, 250);
	}
}

function drawRecall() {
	const d = G.data, body = $("#body");
	if (d.kind === "mixed") {
		if (!G.mixedPick) G.mixedPick = d.items.map(() => null);
		body.innerHTML = d.items.map((it, i) => {
			if (it.kind === "pick") {
				const pool = it.pool;
				const answer = G.mixedPick[i];
				return `<div class="mixed-rrow"><div class="mixed-index">${i + 1} <b>${it.type === "intl" ? "International name" : it.type}</b></div><div class="mixed-answer">
					<button class="slot mixed-slot ${answer != null ? "filled" : ""}" data-mixed-slot="${i}">${answer != null ? pool[answer].html : "Choose"}</button>
					<div class="palette mixed-palette">${pool.map((p, j) => `<button class="pal ${answer === j ? "selected" : ""}" data-mixed-pick="${i}" data-mixed-value="${j}">${p.html}</button>`).join("")}</div>
				</div></div>`;
			}
			const inputs = it.ans.map((_, j) => `<input data-i="${i}" data-j="${j}" placeholder="${it.ph[j]}" autocomplete="off" autocapitalize="off" ${it.num ? `inputmode="numeric" pattern="[0-9]*" enterkeyhint="next" maxlength="${it.num}"` : ""} />`).join("");
			return `<div class="mixed-rrow"><div class="mixed-index">${i + 1} <b>${it.type === "intl" ? "International name" : it.type}</b></div><div class="inp">${inputs}</div></div>`;
		}).join("");
		body.onclick = (e) => {
			const slot = e.target.closest("[data-mixed-slot]");
			const pick = e.target.closest("[data-mixed-pick]");
			if (slot) G.mixedPick[+slot.dataset.mixedSlot] = null;
			else if (pick) G.mixedPick[+pick.dataset.mixedPick] = +pick.dataset.mixedValue;
			else return;
			drawRecall();
		};
		body.onkeydown = (e) => {
			const all = [...body.querySelectorAll("input")], k = all.indexOf(e.target);
			if (e.key === "Enter") all[k + 1]?.focus();
			if (e.key === "Backspace" && !e.target.value) all[k - 1]?.focus();
		};
		body.oninput = (e) => {
			const t = e.target;
			if (!(t.maxLength > 0)) return;
			t.value = t.value.replace(/\D/g, "");
			if (t.value.length >= t.maxLength) {
				const all = [...body.querySelectorAll("input")];
				all[all.indexOf(t) + 1]?.focus();
			}
		};
		body.querySelector("input")?.focus();
		icons();
	} else if (d.kind === "pick") {
		if (!G.pick) G.pick = { ans: Array(d.items.length).fill(null), act: 0 };
		const { ans, act } = G.pick;
		body.innerHTML = `<div class="slots ${G.m.id}">${d.items.map((_, i) =>
			`<button class="slot ${i === act ? "act" : ""}" data-i="${i}"><small>${i + 1}</small>${ans[i] != null ? d.pool[ans[i]].html : ""}</button>`).join("")}</div>
			<div class="palette ${G.m.id}">${d.pool.map((p, j) => `<button class="pal ${ans.includes(j) ? "used" : ""}" data-j="${j}">${p.html}</button>`).join("")}</div>`;
		body.onclick = (e) => {
			const s = e.target.closest(".slot"), p = e.target.closest(".pal"), P = G.pick;
			if (s) { const i = +s.dataset.i; P.ans[i] = null; P.act = i; }
			else if (p && !P.ans.includes(+p.dataset.j)) {
				P.ans[P.act] = +p.dataset.j;
				const after = P.ans.findIndex((v, i) => v == null && i > P.act);
				const before = P.ans.findIndex((v) => v == null);
				if (after >= 0) P.act = after;
				else if (before >= 0) P.act = before;
			} else return;
			drawRecall();
		};
	} else {
		body.innerHTML = d.items.map((it, i) => `<div class="rrow"><div class="pr">${it.prompt || i + 1}</div><div class="inp">${it.ans.map((_, j) =>
			`<input data-i="${i}" data-j="${j}" placeholder="${it.ph[j]}" autocomplete="off" autocapitalize="off" ${it.num ? `inputmode="numeric" pattern="[0-9]*" enterkeyhint="next" maxlength="${it.num}"` : ""} />`).join("")}</div></div>`).join("");
		body.onkeydown = (e) => {
			const all = [...body.querySelectorAll("input")], k = all.indexOf(e.target);
			if (e.key === "Enter") all[k + 1]?.focus();
			if (e.key === "Backspace" && !e.target.value) all[k - 1]?.focus();
		};
		body.oninput = (e) => {
			const t = e.target;
			if (!(t.maxLength > 0)) return;
			t.value = t.value.replace(/\D/g, "");
			if (t.value.length >= t.maxLength) {
				const all = [...body.querySelectorAll("input")];
				all[all.indexOf(t) + 1]?.focus();
			}
		};
		body.querySelector("input")?.focus();
	}
}

function collect() {
	if (G.data.kind === "mixed") {
		G.typed = G.data.items.map((_, i) => [...document.querySelectorAll(`#body input[data-i="${i}"]`)].map((x) => x.value.trim()));
		return;
	}
	if (G.data.kind !== "type") return;
	G.typed = G.data.items.map((_, i) => [...document.querySelectorAll(`#body input[data-i="${i}"]`)].map((x) => x.value.trim()));
}

function results() {
	const { m, data: d } = G;
	let good, total = d.items.length, list, oks;
	if (d.kind === "mixed") {
		const rows = d.items.map((it, i) => {
			let ok;
			let mine;
			if (it.kind === "pick") {
				const a = G.mixedPick?.[i];
				ok = a != null && a === it.id;
				mine = a != null ? it.pool[a].html : '<span class="empty">—</span>';
			} else {
				const a = G.typed?.[i] || [];
				ok = it.ans.every((x, j) => norm(x) === norm(a[j] || ""));
				mine = a.filter(Boolean).join(" ") || "—";
			}
			return {
				ok,
				h: `<div class="mixed-result ${it.kind === "pick" ? "pick" : ""} ${it.type}">
					<div class="mixed-index">${i + 1} <b>${it.type === "intl" ? "International name" : it.type}</b></div>
					<div class="mixed-answer ${ok ? "ok" : "bad"}">${mine}${ok ? "" : it.kind === "pick" ? `<div class="correct">${it.html}</div>` : ` <small>correct: ${it.ans.join(" ")}</small>`}</div>
				</div>`
			};
		});
		oks = rows.map((r) => r.ok);
		good = oks.filter(Boolean).length;
		list = `<div class="mixed-results">${rows.map((r) => r.h).join("")}</div>`;
	} else if (d.kind === "pick") {
		const cells = d.items.map((it, i) => {
			const a = G.pick?.ans[i], ok = a === it.id;
			const mine = a != null ? d.pool[a].html : '<span class="empty">—</span>';
			return { ok, h: `<div class="rc"><i>${i + 1}</i><div class="rp ${ok ? "ok" : "bad"}">${mine}</div>${ok ? "" : `<div class="rp ok">${it.html}</div>`}</div>` };
		});
		oks = cells.map((c) => c.ok);
		good = oks.filter(Boolean).length;
		list = `<div class="rgrid ${m.id}">${cells.map((c) => c.h).join("")}</div>`;
	} else {
		const rows = d.items.map((it, i) => {
			const a = G.typed?.[i] || [], ok = it.ans.every((x, j) => norm(x) === norm(a[j] || ""));
			return { ok, pr: it.prompt || i + 1, v: ok ? it.ans.join(" ") : `${a.filter(Boolean).join(" ") || "—"} <small>correct: ${it.ans.join(" ")}</small>` };
		});
		oks = rows.map((r) => r.ok);
		good = oks.filter(Boolean).length;
		list = rows.map((r) => `<div class="res ${r.ok ? "ok" : "bad"}"><div class="pr">${r.pr}</div><div class="v">${r.v}</div></div>`).join("");
	}
	let units = good, totalUnits = total;
	if (m.id === "numbers") {
		units = d.items.reduce((sum, it, i) => sum + (oks[i] ? it.ans[0].length : 0), 0);
		totalUnits = d.items.reduce((sum, it) => sum + it.ans[0].length, 0);
	}
	const memTime = G.memTime || 1;
	const mine = { n: units, t: memTime };
	const prev = getRecord(m.id);
	const isNew = units > 0 && (!prev || isBetter(mine, prev));
	if (isNew) save("mt_record_" + m.id, { ...mine, d: Date.now() });
	const recLine = isNew
		? `<span class="rec new"><i data-lucide="trophy"></i>New record! ${recText(m.id, mine)}${prev ? ` (previous: ${recText(m.id, prev)})` : ""}</span>`
		: recChip(m.id);
	$("#play").innerHTML = `<div class="panel" style="--c:${m.c}">
		<h2><span class="ico"><i data-lucide="${m.i}"></i></span>${m.t}: results</h2>
		<div class="score">${units} / ${totalUnits}</div>
		<div class="recs">${recLine}<span class="rec"><i data-lucide="timer"></i>Memorization time: ${dur(memTime)}</span></div>
		<div class="row-btns" style="margin-bottom:16px"><button class="btn main" id="again">Try again</button><button class="btn" id="menu-btn">Menu</button></div>
		${list}
	</div>`;
	icons();
	$("#again").onclick = () => start(m, G.n, G.times);
	$("#menu-btn").onclick = () => showView("menu");
}

renderMenu();