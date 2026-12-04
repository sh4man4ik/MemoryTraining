export const shuffle = (items) => {
	const result = [...items];
	for (let i = result.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[result[i], result[j]] = [result[j], result[i]];
	}
	return result;
};

export const norm = (value) =>
	String(value)
		.toLowerCase()
		.replace(/ł/g, "l")
		.replace(/ı/g, "i")
		.replace(/ø/g, "o")
		.replace(/đ/g, "d")
		.replace(/ß/g, "ss")
		.replace(/æ/g, "ae")
		.normalize("NFD")
		.replace(/[\u0300-\u036f]/g, "")
		.replace(/[^a-zа-яё0-9]/g, "");
