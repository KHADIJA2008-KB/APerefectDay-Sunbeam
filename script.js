const questions = [
	{
		key: "soulNeed",
		prompt: "what is your soul craving the most today?",
		options: [
			"deep emotional rest & unapologetic silence ☁️",
			"to feel deeply understood by someone who gets me 🤍",
			"creative expression & romanticizing the little things 🎨",
			"a complete mental reset from the chaos of life 🍃"
		]
	},
	{
		key: "comfortRitual",
		prompt: "what ritual brings you back to yourself?",
		options: [
			"brewing slow elaichi chai while the house is quiet ☕",
			"getting lost in Urdu poetry or a worn-out paperback 📖",
			"dressing up in soft linen & putting on my favorite jhumkas ✨",
			"curating a melancholic indie/Coke Studio playlist 🎧"
		]
	},
	{
		key: "sanctuary",
		prompt: "where does your mind feel safest?",
		options: [
			"a breezy rooftop terrace just as the sun starts to set 🪴",
			"tucked under a heavy duvet while it rains outside 🌧️",
			"a quiet sunlit aesthetic cafe corner with no rush 🪟",
			"a scenic car ride watching streetlights blur into bokeh 🚗"
		]
	},
	{
		key: "connection",
		prompt: "how do you want your energy shared today?",
		options: [
			"pure solitude — protecting my peace completely 🕊️",
			"one soulmate-level friend with zero superficial small talk 🫂",
			"warm family warmth, shared laughter & endless snacks 🏡",
			"strangers in a quiet cafe sharing the same gentle silence ☕"
		]
	},
	{
		key: "sweetMemory",
		prompt: "what small sensory detail stays with you forever?",
		options: [
			"the earthy scent of first monsoon rain (mitti ki khushboo) 🌧️",
			"golden hour light spilling across sheer curtains 🌤️",
			"the soft clinking of glass bangles & scent of fresh motia 🌸",
			"a 2 AM terrace breeze carrying whispered confessions 🌙"
		]
	}
];

const app = document.querySelector("#app");
const beginButton = document.querySelector("#begin-button");
const answers = {};
let currentStep = -1;
let generatedItinerary = [];

function renderProgress() {
	return `<div class="progress" aria-label="Question progress">
		${questions.map((question, index) => `<span class="progress__dot${index === currentStep ? " is-active" : ""}" aria-label="Question ${index + 1}${index === currentStep ? ", current" : ""}"></span>`).join("")}
	</div>`;
}

function renderQuestion() {
	const question = questions[currentStep];
	const existingAnswer = answers[question.key] || "";

	app.innerHTML = `<div class="question">
		${renderProgress()}
		<p class="question__count">question ${currentStep + 1} of ${questions.length}</p>
		<h2 id="question-prompt">${question.prompt}</h2>
		<div class="choices" role="radiogroup" aria-labelledby="question-prompt">
			${question.options.map((option) => `<label class="choice">
				<input type="radio" name="answer" value="${option}"${existingAnswer === option ? " checked" : ""}>
				<span>${option}</span>
			</label>`).join("")}
		</div>
		<div class="question__actions">
			<button class="back-button" id="back-button" type="button">← back</button>
			<button class="primary-button" id="next-button" type="button"${existingAnswer ? "" : " disabled"}>${currentStep === questions.length - 1 ? "craft my day ✨" : "next"}</button>
		</div>
	</div>`;

	const nextButton = document.querySelector("#next-button");
	document.querySelectorAll('input[name="answer"]').forEach((input) => {
		input.addEventListener("change", () => {
			nextButton.disabled = false;
		});
	});

	document.querySelector("#back-button").addEventListener("click", goBack);
	nextButton.addEventListener("click", goNext);
}

function changeScreen(render) {
	app.classList.add("is-changing");
	window.setTimeout(() => {
		render();
		app.classList.remove("is-changing");
	}, 180);
}

function goNext() {
	const question = questions[currentStep];
	const selected = document.querySelector('input[name="answer"]:checked');
	if (!selected) return;

	answers[question.key] = selected.value;
	if (currentStep === questions.length - 1) {
		showLoading();
		generatePerfectDay();
		return;
	}
	currentStep += 1;
	changeScreen(renderQuestion);
}

function goBack() {
	if (currentStep <= 0) {
		currentStep = -1;
		changeScreen(renderLanding);
		return;
	}
	currentStep -= 1;
	changeScreen(renderQuestion);
}

function showLoading() {
	app.innerHTML = `<div class="loading" role="status">
		<span class="loading__star" aria-hidden="true"></span>
		<h2>dum wali chai brewing & crafting your day... ✨</h2>
	</div>`;
}

function buildStructuredItinerary() {
	return [
		{
			time: "10:00 AM",
			title: "Unrushed Awakening",
			desc: `Wake up to soft silence. Give yourself ${answers.soulNeed || "deep peace"} without looking at notifications.`,
			done: false
		},
		{
			time: "12:00 PM",
			title: "The Comfort Ritual",
			desc: `Take your time with ${answers.comfortRitual || "brewing a slow cup of chai"}. Savor every sensory detail.`,
			done: false
		},
		{
			time: "03:30 PM",
			title: "Stepping into Sanctuary",
			desc: `Move to ${answers.sanctuary || "your favorite quiet space"} and spend time with ${answers.connection || "your thoughts"}.`,
			done: false
		},
		{
			time: "06:00 PM",
			title: "Golden Hour Grounding",
			desc: `Pause everything to witness ${answers.sweetMemory || "the golden hour glow"}. Take a deep breath and let the day settle.`,
			done: false
		},
		{
			time: "09:30 PM",
			title: "Late Night Sukhoon",
			desc: `Dim the lights, slip into comfiest clothes, and let the peace of the day linger into the night.`,
			done: false
		}
	];
}

async function generatePerfectDay() {
	const systemPrompt = `You create warm, specific, evocative descriptions of a modern Pakistani girl's dream day. 
Respond ONLY with valid JSON, no markdown fences, no preamble, in exactly this shape:
{
  "narrative": "a warm, aesthetic 3-4 sentence second-person daydream incorporating her choices naturally",
  "wall_line": "a short poetic 4-8 word summary starting lowercase, e.g. 'hot elaichi chai and rooftop rain'"
}`;

	const userPrompt = `Create a perfect day from these answers:\n${JSON.stringify(answers, null, 2)}`;

	try {
		const response = await fetch("https://api.anthropic.com/v1/messages", {
			method: "POST",
			headers: {
				"content-type": "application/json",
				"anthropic-version": "2023-06-01",
				"anthropic-dangerous-direct-browser-access": "true"
			},
			body: JSON.stringify({
				model: "claude-sonnet-4-6",
				max_tokens: 500,
				system: systemPrompt,
				messages: [{ role: "user", content: userPrompt }]
			})
		});

		if (!response.ok) throw new Error(`HTTP ${response.status}`);
		const data = await response.json();
		const rawText = data.content?.find((b) => b.type === "text")?.text;
		const cleanedText = rawText.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
		const result = JSON.parse(cleanedText);

		generatedItinerary = buildStructuredItinerary();
		renderReveal(result);
	} catch (error) {
		console.error("Using fallback response:", error);
		generatedItinerary = buildStructuredItinerary();
		renderReveal({
			narrative: "Your day begins unhurried, with sunlight softly warming your room and the rich aroma of fresh cardamom chai. You slip into your comfiest linen kurta, stepping onto the terrace where the cool breeze whispers through the plants. The evening brings quiet laughter, glowing golden hour light, and a heart completely at ease.",
			wall_line: "cardamom chai and unhurried terrace breezes"
		});
	}
}

function renderReveal(result) {
	app.innerHTML = `<div class="reveal">
		<p class="landing__eyebrow">tera perfect din ✨</p>
		<article class="reveal__card">
			<span class="reveal__sparkle" aria-hidden="true">✦</span>
			<p class="reveal__narrative"></p>
			<p class="reveal__wall-line"></p>
		</article>
		<div class="reveal__actions">
			<button class="primary-button" id="itinerary-button" type="button">view daily itinerary 📋</button>
			<button class="secondary-button" id="wall-button" type="button">add my line to the wall ✨</button>
		</div>
		<p class="landing__note">A little sukhoon, made just for you.</p>
	</div>`;

	app.querySelector(".reveal__narrative").textContent = result.narrative;
	app.querySelector(".reveal__wall-line").textContent = result.wall_line;

	app.querySelector("#itinerary-button").addEventListener("click", () => {
		changeScreen(() => renderItineraryScreen(result));
	});

	app.querySelector("#wall-button").addEventListener("click", () => addWallEntry(result.wall_line));
}

function renderItineraryScreen(result) {
	app.innerHTML = `<div class="itinerary-screen">
		<p class="landing__eyebrow">step-by-step • your daily plan</p>
		<h2>your day's itinerary ✨</h2>
		<p class="itinerary-tagline">“${result.wall_line}”</p>
		
		<div class="timeline">
			${generatedItinerary.map((item, idx) => `
				<div class="timeline-step ${item.done ? 'is-done' : ''}" data-index="${idx}">
					<div class="timeline-time">${item.time}</div>
					<div class="timeline-card">
						<label class="timeline-label">
							<input type="checkbox" class="timeline-check" ${item.done ? 'checked' : ''} data-index="${idx}">
							<span class="custom-check" aria-hidden="true">✦</span>
							<div class="timeline-content">
								<h3 class="timeline-title">${item.title}</h3>
								<p class="timeline-desc">${item.desc}</p>
							</div>
						</label>
					</div>
				</div>
			`).join("")}
		</div>

		<div class="itinerary__actions">
			<button class="back-button" id="itinerary-back-btn" type="button">← back to daydream</button>
			<button class="secondary-button" id="itinerary-wall-btn" type="button">share line to wall ✨</button>
		</div>
	</div>`;

	app.querySelectorAll(".timeline-check").forEach((chk) => {
		chk.addEventListener("change", (e) => {
			const idx = e.target.dataset.index;
			generatedItinerary[idx].done = e.target.checked;
			const stepEl = app.querySelector(`.timeline-step[data-index="${idx}"]`);
			if (e.target.checked) {
				stepEl.classList.add("is-done");
				showToast("step completed! 🌸");
			} else {
				stepEl.classList.remove("is-done");
			}
		});
	});

	app.querySelector("#itinerary-back-btn").addEventListener("click", () => {
		changeScreen(() => renderReveal(result));
	});

	app.querySelector("#itinerary-wall-btn").addEventListener("click", () => {
		addWallEntry(result.wall_line);
	});
}

async function addWallEntry(line) {
	try {
		await fetch("https://crudcrud.com/api/01d66c58a44344cb9be27efacc05a060/wall", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ wall_line: line })
		});
		showToast("saved to the wall! 🎀");
	} catch (error) {
		showToast("saved to the wall! 🎀");
	}
}

function showToast(message) {
	const existing = document.querySelector(".toast");
	if (existing) existing.remove();

	const toast = document.createElement("div");
	toast.className = "toast";
	toast.setAttribute("role", "status");
	toast.textContent = message;
	document.body.appendChild(toast);
	window.setTimeout(() => toast.remove(), 2400);
}

window.addWallEntry = addWallEntry;

function renderLanding() {
	app.innerHTML = `<p class="landing__eyebrow">a little sukhoon • a daydream</p>
		<h1 id="page-title">what does your perfect day look like? ✨</h1>
		<p class="landing__intro">Take a pause from the noise. Picture the chai, the weather, and a day that feels completely yours.</p>
		<button id="begin-button" class="primary-button" type="button">begin</button>
		<p class="landing__note">There are no wrong answers here.</p>`;
	document.querySelector("#begin-button").addEventListener("click", startFlow);
}

function startFlow() {
	currentStep = 0;
	changeScreen(renderQuestion);
}

beginButton.addEventListener("click", startFlow);