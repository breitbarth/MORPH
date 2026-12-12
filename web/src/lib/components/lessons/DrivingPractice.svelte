<script lang="ts">
	import { directions, goal, motion, move, size, start } from "../../lessons/driving/practice.js";
	import { drivingQuestions, type Question, type QuestionAnswer } from "../../lessons/driving/questions.js";

	type Key = Question["key"];
	let { questions = drivingQuestions, onClose, nextPage }: {
		questions?: Question[];
		onClose?: () => void;
		nextPage?: { href: string; name: string };
	} = $props();

	const keys: Key[] = ["w", "a", "s", "d"];
	let pose = $state({ ...start });
	let last = $state<Key | null>(null);
	let blocked = $state(false);
	let index = $state(0);
	let feedback = $state<"correct" | "retry" | null>(null);
	let moves = $state(0);
	let question = $derived(questions[index]);
	let finished = $derived(!question && pose.x === goal.x && pose.y === goal.y);
	const cell = (x: number, y: number) => String.fromCharCode(65 + x) + (y + 1);

	function drive(key: Key) {
		if (finished) return;
		const next = move(pose, key);
		blocked = next === pose;
		last = key;
		if (!blocked) {
			pose = next;
			moves++;
		}
	}

	function onKey(event: KeyboardEvent) {
		if (event.repeat || event.ctrlKey || event.altKey || event.metaKey || event.isComposing) return;
		const key = event.key.toLowerCase();
		if (key === "w" || key === "a" || key === "s" || key === "d") drive(key);
	}

	function resetBoard() {
		pose = { ...start };
		blocked = false;
		moves = 0;
		last = null;
	}

	function answer(choice: QuestionAnswer) {
		feedback = choice === question.correct ? "correct" : "retry";
	}

	function advance() {
		index = finished ? 0 : index + 1;
		feedback = null;
		resetBoard();
	}
</script>

<svelte:window onkeydown={onKey} />

<div class="practice">
	<header>
		<div>
			<p class="tag">MORPH / Lesson 1</p>
			<h1>Driving practice</h1>
		</div>
		{#if onClose}
			<button class="exit" onclick={onClose}>Back to lesson</button>
		{/if}
	</header>
	<div class="activity">
		<div class="console">
			<div class="readout">
				<strong>{cell(pose.x, pose.y)} · Facing {directions[pose.heading]}</strong>
				<button class="reset" onclick={resetBoard}>Reset board</button>
			</div>
			<svg viewBox="-15 -15 318 318" aria-hidden="true">
				{#each Array(size) as _, i}
					<text x={30 + i * 60} y="-3">{String.fromCharCode(65 + i)}</text>
					<text x="-9" y={34 + i * 60}>{i + 1}</text>
					{#each Array(size) as _, j}
						<rect x={j * 60 + 2} y={i * 60 + 2} width="56" height="56" rx="8"
							fill={i === pose.y && j === pose.x ? "#d6f3e8" : "#edf3f4"} />
					{/each}
				{/each}
				{#if !question}
					<g transform={`translate(${goal.x * 60 + 30} ${goal.y * 60 + 30})`}>
						<circle r="23" fill="#fce7b7" stroke="#b45309" stroke-width="2" />
						<path d="M-7 14V-14l21 7-21 7" fill="#c45712" stroke="#733609" stroke-width="2" />
					</g>
				{/if}
				<g transform={`translate(${pose.x * 60 + 30} ${pose.y * 60 + 30}) rotate(${pose.heading * 90})`}>
					{#each [-22, 13] as offset}
						<rect x={offset} y="-15" width="9" height="30" rx="4" fill="#112f40" />
						{#each [-9, -3, 3, 9] as dy}
							<path d={`M${offset} ${dy}h9`} stroke="#7093a1" stroke-width="2" />
						{/each}
					{/each}
					<rect x="-15" y="-19" width="30" height="38" rx="9" fill="#08766e" stroke="#014f4b" stroke-width="2" />
					<path d="M-8 1L0-11 8 1H3V9H-3V1Z" fill="white" />
					<path d="M-6 15H6" stroke="#ffe09b" stroke-width="3" stroke-linecap="round" />
				</g>
			</svg>
			<div class="keys" aria-label="Practice controls" role="group">
				{#each keys as key}
					<button aria-label={`Drive with ${key.toUpperCase()}`} aria-keyshortcuts={key.toUpperCase()} class:used={last === key}
						disabled={finished} onclick={() => drive(key)}>{key.toUpperCase()}</button>
				{/each}
			</div>
			<div class="status" role="status">
				<span class="sr">{cell(pose.x, pose.y)}, facing {directions[pose.heading]}.</span>
				{#if blocked}
					<strong>Edge of the board</strong>
					<p>Turn or move the other way.</p>
				{:else if last}
					<strong>{last.toUpperCase()} · {motion[last].name}</strong>
					<p>Left wheels {motion[last].left} · Right wheels {motion[last].right}</p>
				{:else}
					<strong>The arrow is the robot’s front.</strong>
					<p>Press a key or tap a button to move one step.</p>
				{/if}
			</div>
		</div>

		<section aria-live="polite">
			<div class="progress" aria-hidden="true">
				{#each Array(questions.length + 1) as _, i}
					<span class:done={i < index || (i === index && (finished || feedback === "correct"))}></span>
				{/each}
			</div>
			{#if question}
				<p class="tag">Question {index + 1} of {questions.length}</p>
				<h2>{question.prompt}</h2>
				<p>Make a prediction. Then try the key and watch the robot.</p>
				<div class="choices">
					{#each question.options as option}
						<button onclick={() => answer(option)} disabled={feedback === "correct"}
							class:chosen={feedback === "correct" && option === question.correct}>
							{option === "left" || option === "right" ? "Rotates " + option : option[0].toUpperCase() + option.slice(1)}
						</button>
					{/each}
				</div>
				{#if feedback === "correct"}
					<p class="explain"><strong>Correct!</strong> The left wheels roll {motion[question.key].left} and the right wheels roll {motion[question.key].right}.</p>
					<button class="primary" onclick={advance}>{index + 1 === questions.length ? "Try the driving challenge" : "Next question"} →</button>
				{:else if feedback === "retry"}
					<p class="explain">Try again. Tap <strong>{question.key.toUpperCase()}</strong> and watch the arrow on the robot.</p>
				{/if}
			{:else if finished}
				<p class="tag">Practice complete</p>
				<h2>You reached the flag!</h2>
				<p>You answered {questions.length} questions and reached {cell(goal.x, goal.y)} in {moves} moves.</p>
				<p>Think back to your turn. Which wheels rolled backward?</p>
				<button class="primary" onclick={advance}>Practice again</button>
				{#if nextPage}
					<a href={nextPage.href}>Continue to {nextPage.name} →</a>
				{/if}
			{:else}
				<p class="tag">On your own · {moves} moves</p>
				<h2>Drive to the flag at {cell(goal.x, goal.y)}.</h2>
				<p>Plan your route before you move. Each tap moves one square or turns the robot a quarter turn.</p>
				<details>
					<summary>Show a hint</summary>
					<p>From the start, move two squares north. Turn right to face east, then move two more squares.</p>
				</details>
			{/if}
		</section>
	</div>
	<footer>Browser practice only. No robot commands are sent. Your score stays on this screen.</footer>
</div>

<style>
	.practice {
		font: 1rem/1.45 "Avenir Next", "Segoe UI", system-ui, sans-serif;
		color: #153545;
		background: white;
		color-scheme: light;
		--teal: #086e64;
	}
	.practice * { box-sizing: border-box; }
	h1, h2, p { margin: 0; }
	header, .readout, .choices, .progress, .keys { display: flex; align-items: center; gap: .6rem; }
	header, .readout { justify-content: space-between; }
	header { background: #103747; color: white; padding: 1rem 1.6rem; }
	h1 { font-size: 1.45rem; font-weight: 720; letter-spacing: -.025em; }
	.tag { color: var(--teal); font-size: .76rem; font-weight: 750; letter-spacing: .11em; text-transform: uppercase; }
	header .tag { color: #98e4d1; }
	.activity { display: grid; grid-template-columns: 1fr 1fr; }
	.console { background: #f8fbfc; padding: .9rem 1.3rem; }
	.readout { font-size: .9rem; }
	svg { display: block; width: min(100%, 19rem); margin: .3rem auto .8rem; }
	text { fill: #526b78; font: 600 11px system-ui; text-anchor: middle; }
	button, summary { cursor: pointer; font: inherit; font-weight: 650; }
	button {
		color: #163744;
		border: 1px solid #adc6cc;
		background: white;
		min-height: 44px;
		border-radius: .7rem;
		padding: .5rem .85rem;
	}
	button:focus-visible, summary:focus-visible { outline: 3px solid #c76805; outline-offset: 3px; }
	button:not(:disabled):hover { border-color: var(--teal); background: #e2f3ee; color: #0d4b46; }
	button:disabled { cursor: default; }
	.exit { font-size: .85rem; }
	.reset { font-size: .82rem; border: 0; background: transparent; text-decoration: underline; color: var(--teal); }
	.keys { justify-content: center; }
	.keys button { font-size: 1.15rem; width: 3.35rem; box-shadow: 0 3px 0 #d2e1e5; }
	.keys .used, .keys button.used:hover, .primary { color: white; background: var(--teal); border-color: var(--teal); }
	.status { text-align: center; font-size: .85rem; margin-top: 1.1rem; min-height: 3.3rem; }
	.status p { color: #49616d; margin-top: .15rem; }
	.sr { position: absolute; clip-path: inset(50%); width: 1px; height: 1px; overflow: hidden; }
	section { padding: 2rem 1.75rem; min-width: 0; }
	.progress { gap: .35rem; margin-bottom: 1.5rem; }
	.progress span { height: 5px; border-radius: 5px; flex: 1; background: #deeaed; }
	.progress .done { background: #0c8877; }
	h2 { font-size: clamp(1.25rem, 3vw, 1.65rem); letter-spacing: -.025em; font-weight: 740; line-height: 1.25; margin: .55rem 0 .85rem; }
	section p:not(.tag) { color: #425d6b; margin-bottom: 1rem; }
	.choices { flex-wrap: wrap; margin-bottom: 1rem; }
	.choices button { flex: 1 1 7rem; }
	.chosen, .explain { background: #e3f6ef; border-color: #187661; }
	.explain { padding: .8rem 1rem; border-radius: .7rem; font-size: .93rem; }
	summary { padding: .5rem 0; color: var(--teal); }
	a { display: block; margin-top: 1rem; color: var(--teal); font-weight: 650; text-decoration: underline; }
	footer { padding: .8rem 1rem; font-size: .8rem; color: #49616d; text-align: center; border-top: 1px solid #d9e5e7; }
	@media (max-width: 700px) {
		.activity { grid-template-columns: 1fr; }
		header { padding: .7rem 1rem; }
		h1 { font-size: 1.16rem; }
		.console { padding: .25rem .8rem .45rem; }
		svg { width: min(100%, 29vh, 14rem); margin: 0 auto .5rem; }
		.status { margin-top: .75rem; min-height: 2.6rem; font-size: .8rem; }
		section { padding: 1rem; }
		.progress { margin-bottom: .75rem; }
		h2 { margin: .25rem 0 .55rem; }
		section p:not(.tag) { margin-bottom: .75rem; font-size: .94rem; }
		.choices { margin-bottom: .6rem; }
	}
</style>
