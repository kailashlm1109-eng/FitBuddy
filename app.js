function showSuccessModal(title, message, buttonText = "Go to login", destination = "login.html") {
	const backdrop = document.createElement("div");
	backdrop.className = "modal-backdrop";
	backdrop.innerHTML = `
		<section class="success-modal" role="dialog" aria-modal="true" aria-labelledby="success-modal-title">
			<div class="modal-icon" aria-hidden="true">✓</div>
			<h2 id="success-modal-title"></h2>
			<p></p>
			<a class="btn btn-success w-100" href="${destination}"></a>
		</section>`;
	backdrop.querySelector("h2").textContent = title;
	backdrop.querySelector("p").textContent = message;
	backdrop.querySelector("a").textContent = buttonText;
	document.body.append(backdrop);
}

document.querySelectorAll("[data-password-toggle]").forEach((button) => {
	button.addEventListener("click", () => {
		const input = button.parentElement.querySelector("input");
		const showing = input.type === "text";
		input.type = showing ? "password" : "text";
		button.setAttribute("aria-pressed", String(!showing));
		button.setAttribute("aria-label", showing ? "Show password" : "Hide password");
	});
});

const recoveryForm = document.querySelector("[data-recovery-form]");
if (recoveryForm) {
	recoveryForm.addEventListener("submit", (event) => {
		event.preventDefault();
		const emailInput = recoveryForm.querySelector('input[type="email"]');
		showSuccessModal(
			"Reset email request submitted",
			`Reset instructions are ready for ${emailInput.value.trim()}. This demo does not send real email.`,
			"Go to login page"
		);
	});
}

const loginForm = document.querySelector("[data-login-form]");
if (loginForm) {
	loginForm.addEventListener("submit", (event) => {
		event.preventDefault();
		window.location.assign("index.html");
	});
}

const registerForm = document.querySelector("[data-register-form]");
if (registerForm) {
	const message = registerForm.querySelector("[data-register-message]");

	registerForm.addEventListener("submit", (event) => {
		event.preventDefault();
		message.textContent = "";
		const form = new FormData(registerForm);
		const email = String(form.get("email")).trim();
		const profile = {
			name: String(form.get("name")).trim(),
			email,
			age: Number(form.get("age")),
			heightCm: Number(form.get("heightCm")),
			weightKg: Number(form.get("weightKg")),
			activityLevel: String(form.get("activityLevel")),
			goal: String(form.get("goal"))
		};

		try {
			localStorage.setItem("fitbuddy.profile", JSON.stringify(profile));
			showSuccessModal(
				"Registration successful",
				"Your FitBuddy profile is ready. Continue to log in.",
				"Go to login page"
			);
		} catch (error) {
			console.error("Could not save the FitBuddy profile.", error);
			message.textContent = "Could not save your profile. Check browser storage and try again.";
		}
	});
}

const activityKey = "fitbuddy.activity";

const dailyChallengeOptions = [
	{ name: "Gentle stretch", description: "Follow the timer for a quick mobility break.", icon: "🧘", seconds: 30 },
	{ name: "Bodyweight squats", description: "Move at a comfortable pace until the timer ends.", icon: "🏋️", seconds: 45 },
	{ name: "March in place", description: "Keep moving gently for one minute.", icon: "🚶", seconds: 60 },
	{ name: "Standing balance", description: "Try a steady balance exercise for 30 seconds.", icon: "🧍", seconds: 30 }
];
const challengeDate = new Date();
challengeDate.setHours(0, 0, 0, 0);
const todayChallenge = dailyChallengeOptions[Math.floor(challengeDate.getTime() / 86400000) % dailyChallengeOptions.length];
const homeChallenge = document.querySelector("[data-home-challenge]");
if (homeChallenge) {
	homeChallenge.textContent = `Today's task: ${todayChallenge.name} · ${todayChallenge.seconds} seconds. Complete it for a daily medal.`;
}

const dailyChallenge = document.querySelector("[data-daily-challenge]");
if (dailyChallenge) {
	const today = new Date();
	const dayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
	const challenge = todayChallenge;
	const stateKey = "fitbuddy.dailyChallenge";
	const name = dailyChallenge.querySelector("[data-challenge-name]");
	const description = dailyChallenge.querySelector("[data-challenge-description]");
	const icon = dailyChallenge.querySelector("[data-challenge-icon]");
	const dateLabel = dailyChallenge.querySelector("[data-challenge-date]");
	const timerDisplay = dailyChallenge.querySelector("[data-challenge-timer]");
	const message = dailyChallenge.querySelector("[data-challenge-message]");
	const startButton = dailyChallenge.querySelector("[data-challenge-start]");
	const badgeName = document.querySelector("[data-badge-name]");
	const badgeCaption = document.querySelector("[data-badge-caption]");
	const badgeIcon = document.querySelector("[data-badge-icon]");
	let state = JSON.parse(localStorage.getItem(stateKey) || "null");
	if (!state || state.day !== dayKey) state = { day: dayKey, status: "available" };
	name.textContent = challenge.name;
	description.textContent = `${challenge.description} · ${challenge.seconds} seconds`;
	icon.textContent = challenge.icon;
	dateLabel.textContent = today.toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" });
	const medals = [
		{ name: "Bronze", icon: "🥉" },
		{ name: "Silver", icon: "🥈" },
		{ name: "Gold", icon: "🥇" }
	];
	let timer;

	function displayChallenge() {
		if (state.status === "complete") {
			message.textContent = "Challenge complete — great job moving today!";
			startButton.textContent = "Completed today";
			startButton.disabled = true;
			badgeName.textContent = `${state.medal.name} daily medal`;
			badgeCaption.textContent = `Earned for completing ${challenge.name}. A new challenge and medal are available tomorrow.`;
			badgeIcon.textContent = state.medal.icon;
			return;
		}
		if (state.status === "running") {
			startButton.textContent = "Challenge in progress";
			startButton.disabled = true;
			timerDisplay.hidden = false;
			return;
		}
		message.textContent = "Join when you're ready. The timer starts automatically.";
	}

	function completeChallenge() {
		clearInterval(timer);
		state.status = "complete";
		state.medal = medals[Math.floor(Math.random() * medals.length)];
		localStorage.setItem(stateKey, JSON.stringify(state));
		recordActivity(challenge.name, challenge.seconds);
		displayChallenge();
		showSuccessModal("Challenge complete!", `You earned a ${state.medal.name} medal. Nice work!`, "See today's reward", "challenges.html");
	}

	function updateTimer() {
		const remaining = Math.max(0, Math.ceil((state.endsAt - Date.now()) / 1000));
		timerDisplay.textContent = `${String(Math.floor(remaining / 60)).padStart(2, "0")}:${String(remaining % 60).padStart(2, "0")}`;
		if (remaining === 0) completeChallenge();
	}

	if (state.status === "running" && state.endsAt <= Date.now()) {
		completeChallenge();
	} else if (state.status === "running") {
		displayChallenge();
		updateTimer();
		if (state.status === "running") timer = setInterval(updateTimer, 250);
	} else {
		displayChallenge();
		if (state.status !== "complete") {
			badgeName.textContent = "Today's medal is waiting";
			badgeCaption.textContent = "Complete the challenge to earn Bronze, Silver, or Gold.";
			badgeIcon.textContent = "🎖️";
		}
	}
	localStorage.setItem(stateKey, JSON.stringify(state));
	startButton.addEventListener("click", () => {
		state.status = "running";
		state.endsAt = Date.now() + challenge.seconds * 1000;
		localStorage.setItem(stateKey, JSON.stringify(state));
		displayChallenge();
		updateTimer();
		timer = setInterval(updateTimer, 250);
	});
}

const statsKey = "fitbuddy.stats";
const stats = JSON.parse(sessionStorage.getItem(statsKey) || "null") || {
	days: Array.from({ length: 7 }, () => ({ steps: 2000 + Math.floor(Math.random() * 9000), calories: 100 + Math.floor(Math.random() * 450) }))
};
sessionStorage.setItem(statsKey, JSON.stringify(stats));

function showStat(selector, value) {
	document.querySelectorAll(selector).forEach((item) => item.textContent = value.toLocaleString());
}

showStat("[data-today-steps]", stats.days[6].steps);
showStat("[data-today-calories]", stats.days[6].calories);
showStat("[data-week-steps]", stats.days.reduce((total, day) => total + day.steps, 0));
showStat("[data-week-calories]", stats.days.reduce((total, day) => total + day.calories, 0));
document.querySelectorAll("[data-chart-bar]").forEach((bar, index) => {
	const day = stats.days[index];
	const date = new Date();
	date.setDate(date.getDate() - (6 - index));
	bar.style.height = `${Math.min(day.steps / 8000 * 100, 100)}%`;
	bar.title = `${day.steps.toLocaleString()} steps`;
	bar.nextElementSibling.textContent = date.toLocaleDateString(undefined, { weekday: "short" });
});

function loadActivity() {
	try { return JSON.parse(localStorage.getItem(activityKey) || "[]"); }
	catch (error) { console.error("Could not load exercise activity.", error); return []; }
}

function getActivityStreak() {
	const activeDates = new Set(loadActivity().map((entry) => new Date(entry.date).toDateString()));
	let streak = 0;
	const date = new Date();
	if (!activeDates.has(date.toDateString())) date.setDate(date.getDate() - 1);
	while (activeDates.has(date.toDateString())) {
		streak += 1;
		date.setDate(date.getDate() - 1);
	}
	return streak;
}

showStat("[data-step-streak]", getActivityStreak());

function recordActivity(exerciseName, durationSeconds) {
	const activity = loadActivity();
	activity.unshift({
		date: new Date().toISOString(),
		exercise: exerciseName,
		minutes: Math.max(1, Math.round(durationSeconds / 60))
	});
	localStorage.setItem(activityKey, JSON.stringify(activity.slice(0, 200)));
}

function exerciseGroup(name) {
	const value = name.toLowerCase();
	if (/push|pull|squat|lunge|plank|strength|weight/.test(value)) return "Strength";
	if (/run|walk|march|cycle|cardio|jump|burpee/.test(value)) return "Cardio";
	if (/yoga|stretch|mobility|balance/.test(value)) return "Flexibility";
	return "General";
}

const activityChart = document.querySelector("[data-activity-chart]");
if (activityChart) {
	const recordedActivity = loadActivity();
	const sampleExercises = ["Stretch", "Bodyweight squats", "Brisk walk", "Yoga flow", "March in place"];
	const sampleActivity = Array.from({ length: 5 }, (_, index) => {
		const daysAgo = index + 1;
		const date = new Date();
		date.setDate(date.getDate() - daysAgo);
		date.setHours(12, 0, 0, 0);
		return {
			date: date.toISOString(),
			exercise: sampleExercises[Math.floor(Math.random() * sampleExercises.length)],
			minutes: 5 + Math.floor(Math.random() * 26),
			sample: true
		};
	});
	const activity = recordedActivity.length ? recordedActivity : sampleActivity;
	const activityNote = document.querySelector("[data-activity-note]");
	if (activityNote && !recordedActivity.length) {
		activityNote.textContent = "Step and calorie totals are sample data. Random sample workouts are shown until you complete and record one.";
	}
	const totals = Array(7).fill(0);
	const now = new Date();
	activity.forEach((entry) => {
		const date = new Date(entry.date);
		const daysAgo = Math.floor((now.setHours(0, 0, 0, 0) - new Date(date).setHours(0, 0, 0, 0)) / 86400000);
		if (daysAgo >= 0 && daysAgo < 7) totals[6 - daysAgo] += Number(entry.minutes) || 0;
	});
	const max = Math.max(...totals, 10);
	activityChart.innerHTML = "";
	totals.forEach((minutes, index) => {
		const date = new Date();
		date.setDate(date.getDate() - (6 - index));
		const column = document.createElement("div");
		column.className = "activity-column";
		column.innerHTML = '<div class="activity-bar"></div><span class="activity-value"></span><span class="activity-label"></span>';
		column.querySelector(".activity-bar").style.height = `${Math.max(minutes / max * 100, 3)}%`;
		column.querySelector(".activity-value").textContent = `${minutes}m`;
		column.querySelector(".activity-label").textContent = date.toLocaleDateString(undefined, { weekday: "short" });
		activityChart.append(column);
	});

	const activeDays = totals.filter((minutes) => minutes > 0).length;
	document.querySelectorAll("[data-active-days]").forEach((item) => item.textContent = `${activeDays} active ${activeDays === 1 ? "day" : "days"}`);
	const groups = {};
	activity.forEach((entry) => {
		const group = exerciseGroup(entry.exercise);
		groups[group] = (groups[group] || 0) + (Number(entry.minutes) || 0);
	});
	const colors = { Strength: "#15945d", Cardio: "#7fc94f", Flexibility: "#65b4a1", General: "#b4dba5" };
	const entries = Object.entries(groups).sort((a, b) => b[1] - a[1]);
	const donut = document.querySelector("[data-exercise-donut]");
	const breakdown = document.querySelector("[data-exercise-breakdown]");
	if (entries.length && donut && breakdown) {
		const total = entries.reduce((sum, [, minutes]) => sum + minutes, 0);
		let cursor = 0;
		const stops = entries.map(([group, minutes]) => {
			const start = cursor;
			cursor += minutes / total * 100;
			return `${colors[group]} ${start}% ${cursor}%`;
		});
		donut.style.background = `conic-gradient(${stops.join(",")})`;
		donut.querySelector("span").textContent = `${total} min`;
		breakdown.innerHTML = entries.map(([group, minutes]) =>
			`<li><span>${group}</span><strong>${minutes} min</strong></li>`).join("");
	}
	const list = document.querySelector("[data-activity-list]");
	if (list) {
		const recent = activity.slice(0, 8);
		list.innerHTML = recent.length ? recent.map((entry) =>
			`<li><span>${entry.sample ? "Sample · " : ""}${entry.exercise}</span><strong>${new Date(entry.date).toLocaleDateString()} · ${entry.minutes} min</strong></li>`
		).join("") : "<li><span>No workouts recorded yet</span><strong>Start an exercise</strong></li>";
	}
}

const reminderText = document.querySelector("[data-reminder-text]");
const consistencyStreak = document.querySelector("[data-consistency-streak]");
if (reminderText && consistencyStreak) {
	const streak = getActivityStreak();
	const reminders = [
		"Take a water break, then try a gentle 30-second stretch.",
		"Feeling stiff? Try today's timed challenge or take a short walk.",
		"Keep it simple: drink a glass of water and do 10 comfortable squats.",
		"Your next workout does not need to be long. Try one minute of marching in place.",
		"Pause for water, roll your shoulders, and get back to your day feeling refreshed."
	];
	function showReminder() {
		reminderText.textContent = reminders[Math.floor(Math.random() * reminders.length)];
	}
	showReminder();
	document.querySelector("[data-new-reminder]")?.addEventListener("click", showReminder);
	const notificationButton = document.querySelector("[data-enable-notifications]");
	if (notificationButton) {
		notificationButton.addEventListener("click", async () => {
			if (!("Notification" in window)) {
				window.alert(reminderText.textContent);
				return;
			}
			const permission = Notification.permission === "granted"
				? "granted"
				: await Notification.requestPermission();
			if (permission === "granted") {
				new Notification("FitBuddy reminder", { body: reminderText.textContent });
			} else {
				window.alert("Notifications are blocked. You can still use the reminder shown here.");
			}
		});
	}
	consistencyStreak.textContent = `${streak} day streak`;
}

const starterPlan = {
	name: "Starter plan",
	exercises: [
		{ name: "Stretch", durationSeconds: 30, laps: 1 },
		{ name: "Push-ups", durationSeconds: 30, laps: 3 },
		{ name: "Pull-ups", durationSeconds: 20, laps: 2 }
	]
};

function loadPlan() {
	const saved = localStorage.getItem("fitbuddy.workoutPlan");
	return saved ? JSON.parse(saved) : starterPlan;
}

const planPage = document.querySelector("[data-workout-plan]");
if (planPage) {
	const nameInput = planPage.querySelector("#plan-name");
	const exerciseForm = planPage.querySelector("[data-add-exercise]");
	const exerciseList = planPage.querySelector("[data-exercise-list]");
	const message = planPage.querySelector("[data-plan-message]");
	const startLink = planPage.querySelector("[data-start-workout]");
	let plan;

	try {
		plan = loadPlan();
	} catch (error) {
		console.error("Could not load the workout plan.", error);
		plan = starterPlan;
		message.textContent = "Could not read the saved plan. A starter plan is shown.";
	}
	nameInput.value = plan.name;

	function showExercises() {
		exerciseList.innerHTML = "";
		plan.exercises.forEach((exercise, index) => {
			const row = document.createElement("li");
			row.className = "exercise-plan-row";
			row.innerHTML = '<span class="row-copy"><strong></strong><span></span></span><button class="btn btn-sm btn-outline-success" type="button">Remove</button>';
			row.querySelector("strong").textContent = exercise.name;
			row.querySelector(".row-copy span").textContent =
				`${exercise.durationSeconds} sec per lap · ${exercise.laps} ${exercise.laps === 1 ? "lap" : "laps"}`;
			row.querySelector("button").addEventListener("click", () => {
				plan.exercises.splice(index, 1);
				showExercises();
			});
			exerciseList.append(row);
		});
	}

	function savePlan() {
		plan.name = nameInput.value.trim() || "My workout plan";
		if (plan.exercises.length === 0) {
			message.textContent = "Add at least one exercise before saving or starting.";
			return false;
		}
		try {
			localStorage.setItem("fitbuddy.workoutPlan", JSON.stringify(plan));
			message.textContent = "Your workout plan is saved on this device.";
			return true;
		} catch (error) {
			console.error("Could not save the workout plan.", error);
			message.textContent = "Could not save the plan. Check browser storage and try again.";
			return false;
		}
	}

	exerciseForm.addEventListener("submit", (event) => {
		event.preventDefault();
		const form = new FormData(exerciseForm);
		plan.exercises.push({
			name: String(form.get("exerciseName")).trim(),
			durationSeconds: Number(form.get("durationSeconds")),
			laps: Number(form.get("laps"))
		});
		showExercises();
		exerciseForm.reset();
		message.textContent = "Exercise added. Save your plan when ready.";
	});

	planPage.querySelector("[data-save-plan]").addEventListener("click", savePlan);
	startLink.addEventListener("click", (event) => {
		if (!savePlan()) event.preventDefault();
	});
	showExercises();
}

const sessionPage = document.querySelector("[data-workout-session]");
if (sessionPage) {
	const nameDisplay = sessionPage.querySelector("[data-session-name]");
	const exerciseDisplay = sessionPage.querySelector("[data-session-exercise]");
	const lapDisplay = sessionPage.querySelector("[data-session-lap]");
	const timerDisplay = sessionPage.querySelector("[data-session-timer]");
	const statusDisplay = sessionPage.querySelector("[data-session-status]");
	const startButton = sessionPage.querySelector("[data-session-start]");
	const pauseButton = sessionPage.querySelector("[data-session-pause]");
	const nextButton = sessionPage.querySelector("[data-session-next]");
	const stopButton = sessionPage.querySelector("[data-session-stop]");
	const message = sessionPage.querySelector("[data-session-message]");
	let plan;

	try {
		plan = loadPlan();
	} catch (error) {
		console.error("Could not load the workout plan.", error);
		plan = { name: "", exercises: [] };
		message.textContent = "Could not read the saved plan. Return to the planner and save it again.";
	}

	let exerciseIndex = 0;
	let lap = 1;
	let seconds = plan.exercises[0] ? plan.exercises[0].durationSeconds : 0;
	let timer;
	let running = false;
	let finished = false;

	function showTimer() {
		const exercise = plan.exercises[exerciseIndex];
		if (!exercise) {
			exerciseDisplay.textContent = "No exercises in this plan";
			timerDisplay.textContent = "00:00";
			startButton.disabled = true;
			pauseButton.disabled = true;
			nextButton.disabled = true;
			stopButton.disabled = true;
			return;
		}

		nameDisplay.textContent = plan.name;
		exerciseDisplay.textContent = exercise.name;
		lapDisplay.textContent = `Lap ${lap} of ${exercise.laps}`;
		timerDisplay.textContent = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
		startButton.disabled = running;
		startButton.textContent = finished ? "Start again" : "Start exercise";
		pauseButton.disabled = !running;
		nextButton.disabled = finished;
		stopButton.disabled = finished;
	}

	function finishWorkout(status) {
		clearInterval(timer);
		running = false;
		finished = true;
		statusDisplay.textContent = status;
		showTimer();
	}

	function nextLap() {
		const exercise = plan.exercises[exerciseIndex];
		clearInterval(timer);
		running = false;
		recordActivity(exercise.name, exercise.durationSeconds);
		if (lap < exercise.laps) lap += 1;
		else {
			exerciseIndex += 1;
			lap = 1;
		}
		if (!plan.exercises[exerciseIndex]) {
			finishWorkout("Plan complete! Take a moment to cool down.");
			return;
		}
		seconds = plan.exercises[exerciseIndex].durationSeconds;
		statusDisplay.textContent = `Exercise complete. Press Start exercise for ${plan.exercises[exerciseIndex].name}.`;
		showTimer();
	}

	showTimer();
	startButton.addEventListener("click", () => {
		if (finished) {
			exerciseIndex = 0;
			lap = 1;
			seconds = plan.exercises[0].durationSeconds;
			finished = false;
		}
		if (!plan.exercises.length) return;
		running = true;
		statusDisplay.textContent = "Workout in progress. Pause or stop whenever you need.";
		clearInterval(timer);
		timer = setInterval(() => {
			seconds -= 1;
			if (seconds <= 0) nextLap();
			else showTimer();
		}, 1000);
		showTimer();
	});

	pauseButton.addEventListener("click", () => {
		clearInterval(timer);
		running = false;
		statusDisplay.textContent = "Paused. Resume when you’re ready.";
		showTimer();
	});
	nextButton.addEventListener("click", nextLap);
	stopButton.addEventListener("click", () => finishWorkout("Workout stopped. Nice job showing up for yourself."));
}