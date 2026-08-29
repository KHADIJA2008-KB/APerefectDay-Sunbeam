const wallGrid = document.querySelector("#wall-grid");
const wallCount = document.querySelector("#wall-count");
const wallCountLabel = document.querySelector("#wall-count-label");
const renderedLines = new Set();
let wallEntries = [];

async function loadSeedEntries() {
	try {
		const response = await fetch("data/wall-seed.json");
		if (!response.ok) throw new Error(`Seed request failed with status ${response.status}`);
		const seedEntries = await response.json();
		wallEntries = seedEntries.filter((entry) => entry && typeof entry.wall_line === "string");
	} catch (error) {
		console.error("Could not load wall seed entries:", error);
		wallEntries = [];
	}

	renderEntries(wallEntries, false);
}

function renderEntries(entries, animate = true) {
	entries.forEach((entry) => {
		const line = entry.wall_line?.trim();
		if (!line || renderedLines.has(line)) return;

		renderedLines.add(line);
		const card = document.createElement("article");
		card.className = "wall-card";
		card.style.setProperty("--card-tilt", `${(Math.random() * 3 - 1.5).toFixed(2)}deg`);
		card.style.setProperty("--card-scale", (0.96 + Math.random() * 0.08).toFixed(2));
		card.innerHTML = `<span class="wall-card__sparkle" aria-hidden="true">✦</span><p></p>`;
		card.querySelector("p").textContent = line;
		if (!animate) card.classList.add("is-seeded");
		wallGrid.appendChild(card);
	});

	wallEntries = [...wallEntries, ...entries.filter((entry) => entry?.wall_line)];
	updateCount();
}

function updateCount() {
	const count = renderedLines.size;
	wallCount.textContent = count;
	wallCountLabel.textContent = count === 1 ? "perfect day" : "perfect days";
}

async function getNewWallEntries() {
	try {
		const response = await fetch("https://crudcrud.com/api/01d66c58a44344cb9be27efacc05a060/wall");
		if (!response.ok) throw new Error("Network response was not ok");
		return await response.json();
	} catch (error) {
		console.error("Failed to fetch wall entries:", error);
		return [];
	}
}

async function pollForNewEntries() {
	try {
		const newEntries = await getNewWallEntries();
		if (Array.isArray(newEntries) && newEntries.length) renderEntries(newEntries);
	} catch (error) {
		console.error("Could not check for new wall entries:", error);
	}
}

loadSeedEntries();
window.setInterval(pollForNewEntries, 4000);
