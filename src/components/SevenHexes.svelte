<script lang="ts">
	import { onMount } from "svelte";
	import { adventures, arrange, layouts, notes, readMap } from "../utils/sevenHexes";
	import HexMap from "./HexMap.svelte";

	let { adventure, layout, selected } = readMap("");
	let drawing: SVGSVGElement;
	let status = "";
	let manualLink = "";
	let busy = false;
	$: sites = arrange(adventure, layout);
	$: current = sites[selected];

	onMount(() => {
		function restore() {
			({ adventure, layout, selected } = readMap(location.hash));
			status = manualLink = "";
		}
		restore();
		window.addEventListener("hashchange", restore);
		return () => window.removeEventListener("hashchange", restore);
	});

	function mapHash(index: number) {
		return `#${adventure.id}-${layout}-${index + 1}`;
	}

	function choose(index: number) {
		selected = index;
		status = manualLink = "";
		history.replaceState(history.state, "", mapHash(index));
	}

	function shuffle() {
		layout = (layout + 1 + Math.floor(Math.random() * (layouts - 1))) % layouts;
		choose(0);
	}

	async function copyLink() {
		status = manualLink = "";
		const url = new URL(mapHash(selected), location.href).href;
		try {
			await navigator.clipboard.writeText(url);
			status = "Ссылка на этот гекс скопирована. Она открывает и секреты Мастера.";
		} catch {
			manualLink = url;
			status = "Скопируйте ссылку вручную. Она открывает и секреты Мастера.";
		}
	}

	function download(blob: Blob, filename: string) {
		const anchor = document.createElement("a");
		anchor.href = URL.createObjectURL(blob);
		anchor.download = filename;
		anchor.click();
		setTimeout(() => URL.revokeObjectURL(anchor.href), 30000);
	}

	function saveNotes() {
		const url = new URL(mapHash(selected), location.href);
		const text = notes(adventure, layout) + `\n\n[Вернуться к гексу ${selected + 1} на карте Мастера](${url.href})\n`;
		download(new Blob([text], { type: "text/markdown;charset=utf-8" }), `master-${adventure.id}-${layout}.md`);
	}

	async function saveMap() {
		busy = true;
		status = manualLink = "";
		const filename = `seven-hexes-${layout}.png`;
		const svg = new XMLSerializer().serializeToString(drawing);
		const source = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
		try {
			const image = new Image();
			image.src = source;
			await image.decode();
			const canvas = document.createElement("canvas");
			canvas.width = image.naturalWidth * 3;
			canvas.height = image.naturalHeight * 3;
			const context = canvas.getContext("2d");
			if (!context) throw new Error();
			context.drawImage(image, 0, 0, canvas.width, canvas.height);
			const png = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve));
			if (!png) throw new Error();
			download(png, filename);
		} catch {
			status = "Не удалось создать PNG. Карта сохранена в формате SVG.";
			download(new Blob([svg], { type: "image/svg+xml" }), filename.replace(".png", ".svg"));
		} finally {
			URL.revokeObjectURL(source);
			busy = false;
		}
	}
</script>

<div class="toolbar">
	<div>
		<p class="eyebrow">Приключение на вечер</p>
		<h1 class="font-serif text-4xl font-bold sm:text-5xl">Семь гексов</h1>
	</div>
	<div class="choices">
		<select aria-label="Выбрать приключение" value={adventure.id} on:change={(event) => {
			adventure = adventures[event.currentTarget.selectedIndex];
			shuffle();
		}}>
			{#each adventures as option}
				<option value={option.id}>{option.title}</option>
			{/each}
		</select>
		<button class="shuffle" on:click={shuffle} title="Переставить гексы в этом приключении">
			<svg viewBox="0 0 24 24" aria-hidden="true">
				<rect x="3" y="3" width="18" height="18" rx="4"/>
				<path stroke-width="3" d="M8 8h.01M16 8h.01M12 12h.01M8 16h.01M16 16h.01"/>
			</svg>
			Перемешать
		</button>
	</div>
</div>

<div class="spread">
	<div>
		<HexMap {sites} {selected} {choose} bind:drawing />
		<p class="mt-2 text-center text-sm">Выберите гекс на карте, чтобы открыть сцену.</p>
	</div>
	<section aria-live="polite" aria-atomic="true">
		<p class="eyebrow">Гекс 0{selected + 1}{selected === 0 ? " · Начало пути" : ""}</p>
		<h2 class="font-serif text-3xl font-bold">{current.title}</h2>
		<p class="opening font-serif">{current.opening}</p>
		<div class="secret">
			<h3 class="eyebrow">Только для Мастера</h3>
			<p>{current.secret}</p>
		</div>
		<h3 class="eyebrow">Куда ведут зацепки</h3>
		{#each current.leads as next}
			<button class="lead" on:click={() => choose(next)}>
				<span>0{next + 1}</span> {sites[next].title}
				<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12H20M14 6L20 12 14 18" /></svg>
			</button>
		{/each}
	</section>
</div>

<div class="actions">
	<button on:click={saveMap} disabled={busy}>
		<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6 9 3 15 6 21 3V18L15 21 9 18 3 21ZM9 3V18M15 6V21"/></svg>
		Карта для игроков · PNG
	</button>
	<button on:click={saveNotes}>
		<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3H15L19 7V21H5ZM14 3V8H19M9 12H15M9 16H13"/></svg>
		Заметки Мастера · MD
	</button>
	<button on:click={copyLink}>
		<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 15 15 9M10 7 13 4A5 5 0 0 1 20 11L17 14M14 17 11 20A5 5 0 0 1 4 13L7 10"/></svg>
		Скопировать ссылку Мастера
	</button>
</div>
<p role="status" class="text-sm text-brand-wave">{status}</p>
{#if manualLink}
	<input aria-label="Ссылка Мастера" readonly value={manualLink} on:focus={(event) => event.currentTarget.select()} />
{/if}

<style>
	.toolbar, .choices, .actions, button { display: flex; align-items: center; gap: .7rem; }
	.toolbar, .choices, .actions { flex-wrap: wrap; }
	.toolbar { justify-content: space-between; margin-bottom: 1.5rem; gap: 1.25rem; }
	.choices { max-width: 100%; }
	.eyebrow {
		color: rgb(var(--brand-gold));
		font-size: .78rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: .11em;
		margin-bottom: .4rem;
	}
	select, input, button {
		min-height: 44px;
		border-radius: .35rem;
		padding: .65rem .9rem;
		font-weight: 600;
		font-size: .925rem;
	}
	input, select, .actions button {
		max-width: 100%;
		border: 1px solid rgb(var(--brand-gold) / .6);
		background: rgb(var(--brand-mist));
	}
	select { cursor: pointer; flex: 1; min-width: 0; }
	input { width: 100%; }
	.shuffle { background: #aa3025; color: white; justify-content: center; }
	.shuffle:hover { background: #8e261b; }
	button:focus-visible, select:focus-visible { outline: 2px solid rgb(var(--brand-wave)); outline-offset: 3px; }
	button:disabled { opacity: .65; cursor: wait; }
	button svg {
		width: 1.25rem;
		flex-shrink: 0;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.8;
		stroke-linejoin: round;
		stroke-linecap: round;
	}
	.spread { display: grid; gap: 1.25rem; align-items: start; }
	section {
		padding: clamp(1.1rem, 2.5vw, 2rem);
		background: rgb(var(--brand-mist));
		border-radius: .4rem;
		border-top: 3px solid rgb(var(--brand-gold));
		line-height: 1.6;
	}
	.opening { margin-top: .85rem; color: rgb(var(--brand-heading)); font-size: 1.16rem; }
	.secret {
		margin: 1.2rem 0;
		padding: 1.1rem 0;
		border-block: 1px solid rgb(var(--brand-gold) / .4);
	}
	.lead {
		background: rgb(var(--brand-night) / .7);
		text-align: left;
		width: 100%;
		margin-top: .45rem;
		color: rgb(var(--brand-wave));
	}
	.lead span { color: rgb(var(--brand-gold)); font-variant-numeric: tabular-nums; }
	.lead svg { margin-left: auto; }
	.actions { margin: 1.25rem 0 .6rem; }
	.actions button { flex: auto; justify-content: center; }
	.actions button:hover, .lead:hover { box-shadow: inset 0 0 0 1px rgb(var(--brand-gold)); }
	@media (min-width: 56rem) {
		.spread { grid-template-columns: 1.15fr 1fr; gap: 1.75rem; }
	}
	@media (max-width: 34rem) {
		.choices { width: 100%; }
		.choices > *, .actions button { flex-basis: 100%; }
	}
</style>
