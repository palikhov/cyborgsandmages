<script lang="ts">
	import {
		business,
		uses,
		classes,
		conditions,
		defaults,
		estimate,
		example,
		generate,
		repairRate,
		sqm,
		streets,
		wards
	} from "../utils/waterdeepBuildings";
	import type { Grade } from "../utils/waterdeepBuildings";
	import { footprint } from "../utils/waterdeepPlans";
	import WaterdeepPlan from "./WaterdeepPlan.svelte";
	import { tick } from "svelte";

	const grades = Object.keys(classes) as Grade[];
	const fmt = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 2 });
	const money = (value: number) => fmt.format(value) + " зм";
	let ward = 2,
		street = 2;
	let house = example();
	let custom = false;
	let priced = false;
	let generator: HTMLElement;
	let floor = 1,
		seed = 6;
	let widthInput = 30,
		depthInput = 30;
	let chosen = false;
	let billCellar = false;
	async function step(next: boolean) {
		priced = next;
		await tick();
		generator.scrollIntoView({ block: "start" });
	}
	let metric = false;
	let plotInput: number | undefined, spaceInput: number | undefined;
	let costs = { ...defaults };
	let fixed = false,
		fixedTax = 0;
	let repair = repairRate(house.wear),
		idle = conditions[house.wear].idle;

	function resetRepair() {
		repair = repairRate(house.wear);
		idle = conditions[house.wear].idle;
	}
	function choose(sample: boolean, selected?: Grade) {
		if (sample) {
			ward = street = 2;
			costs = { ...defaults };
			metric = false;
		}
		house = sample ? example() : generate(ward, undefined, selected);
		chosen = !!selected;
		seed = sample ? 6 : Math.floor(Math.random() * 100000);
		const dimensions = sample ? { width: 30, depth: 30 } : footprint(house, seed);
		widthInput = dimensions.width * (metric ? 0.3048 : 1);
		depthInput = dimensions.depth * (metric ? 0.3048 : 1);
		floor = 1;
		billCellar = false;
		fixedTax = 0;
		fixed = custom = false;
		plotInput = spaceInput = undefined;
		resetRepair();
	}
	function purpose(use: number) {
		house.use = use;
		house.title = uses[house.grade][use - 1];
		house.commercial = business(house.grade, use);
		custom = true;
	}
	function changeClass(grade: Grade) {
		house.grade = grade;
		purpose(1);
		widthInput = depthInput = classes[grade].side * (metric ? 0.3048 : 1);
		plotInput = spaceInput = undefined;
		floor = 1;
	}
	function changeUnits() {
		const multiplier = metric ? 1 / sqm : sqm;
		if (widthInput != null) widthInput = Number((widthInput * Math.sqrt(multiplier)).toPrecision(12));
		if (depthInput != null) depthInput = Number((depthInput * Math.sqrt(multiplier)).toPrecision(12));
		if (plotInput != null) plotInput = Number((plotInput * multiplier).toPrecision(12));
		if (spaceInput != null) spaceInput = Number((spaceInput * multiplier).toPrecision(12));
		metric = !metric;
	}
	$: unit = metric ? "м²" : "фут²";
	$: scale = metric ? sqm : 1;
	$: footprintArea = (widthInput * depthInput) / scale;
	$: plot = plotInput == null ? footprintArea : plotInput / scale;
	$: units = house.floors + Number(house.cellar && billCellar);
	$: space = spaceInput == null ? footprintArea * units : spaceInput / scale;
	$: ratio = Math.sqrt(space / units / footprintArea);
	$: width = (widthInput / Math.sqrt(scale)) * ratio;
	$: depth = (depthInput / Math.sqrt(scale)) * ratio;
	$: geometry =
		Number.isInteger(house.floors) &&
		house.floors > 0 &&
		house.floors <= 100 &&
		widthInput > 0 &&
		depthInput > 0 &&
		Number.isFinite(width + depth) &&
		width > 0 &&
		depth > 0 &&
		plot > 0;
	$: if (floor > house.floors || (!house.cellar && floor === 0)) floor = 1;
	$: result = estimate({
		...costs,
		grade: house.grade,
		commercial: house.commercial,
		wear: house.wear,
		ward,
		street,
		plot,
		space,
		repair,
		idle,
		fixedTax: fixed ? fixedTax : undefined
	});
	$: valid =
		geometry &&
		costs.share <= 100 &&
		idle <= 12 &&
		[repair, idle, costs.rate, costs.share, costs.other, costs.upkeep, fixed ? fixedTax : costs.tax].every(
			(n) => Number.isFinite(n) && n >= 0
		) &&
		Object.values(result).every(Number.isFinite);
	$: title = house.title;
	$: description = [
		wards[ward].name + " район",
		streets[street].name.toLowerCase(),
		"класс " + house.grade,
		"этажей — " + house.floors,
		house.cellar ? "с подвалом" : "без подвала"
	].join(" · ");
	$: budget = [
		["Аренда за месяц", result.current, result.restored],
		["Аренда за год", result.current * 12, result.restored * 12],
		["Содержание за год", result.upkeep, result.upkeep],
		["Налог за год", result.tax, result.tax],
		["Прочие расходы за год", costs.other * 12, costs.other * 12],
		["Чистый доход за месяц", result.net / 12, result.after / 12],
		["Чистый доход за год", result.net, result.after]
	] as const;
	function save() {
		const text = [
			title,
			description,
			conditions[house.wear].name,
			"Размеры этажа " + fmt.format(width) + " × " + fmt.format(depth) + " футов",
			custom ? "" : house.tower + " " + house.note,
			"Участок " + fmt.format(plot * scale) + " " + unit + ", все этажи " + fmt.format(space * scale) + " " + unit,
			"Покупка " + money(result.purchase) + ", включая сборы " + money(result.fee),
			"Строительство с землёй " + money(result.construction),
			"Ремонт " + money(result.repair) + ", простой " + idle + " мес.",
			"Сдаётся " + costs.share + "% площади по ставке " + costs.rate + "% в месяц",
			"",
			"Показатель / сейчас / после ремонта",
			...budget.map(([label, a, b]) => [label, money(a), money(b)].join(" / ")),
			"Первый год с ремонтом " + money(result.first)
		].join("\n");
		const link = document.createElement("a");
		link.href = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
		link.download = "Глубоководье — " + title + ".txt";
		link.click();
		setTimeout(() => URL.revokeObjectURL(link.href), 1000);
	}
</script>

<section
	id="waterdeep-generator"
	bind:this={generator}
	class="not-prose font-sans"
	aria-label="Генератор зданий Глубоководья"
	data-pagefind-ignore>
	<div class="actions">
		<button
			aria-pressed={!priced}
			on:click={() => step(false)}>1. Здание и планы</button>
		<button
			aria-pressed={priced}
			disabled={!geometry}
			on:click={() => step(true)}>2. Оценка этого дома</button>
	</div>
	{#if !priced}
		<div class="fields">
			<label
				>Класс здания
				<select
					value={house.grade}
					on:change={(event) => changeClass(event.currentTarget.value as Grade)}>
					{#each grades as key}<option value={key}>{key} · {classes[key].name}</option>{/each}
				</select>
			</label>
			<label
				>Район
				<select
					bind:value={ward}
					on:change={() => (custom = true)}>
					{#each wards as w, i}<option value={i}>{w.name} (+{w.premium}%)</option>{/each}
				</select>
			</label>
			<label
				>Улица
				<select bind:value={street}>
					{#each streets as road, i}<option value={i}>{road.name} (+{road.premium}%)</option>{/each}
				</select>
			</label>
		</div>
		<div class="actions">
			<button
				class="roll"
				on:click={() => choose(false, house.grade)}>Сгенерировать дом класса {house.grade}</button>
			<button on:click={() => choose(false)}>Случайный дом по району</button>
			<button on:click={() => choose(true)}>Вернуть дом из статьи</button>
		</div>
		<div
			class="result"
			aria-live="polite">
			<strong>{title}</strong>
			<div>{description}</div>
			{#if !custom}
				<div>{house.tower} {house.note}</div>
				<small
					>{chosen ? "Класс задан · остальные броски" : "Броски по порядку"} · {house.rolls.join(
						" · "
					)}{#if wards[ward].shift}{" (к состоянию " + (wards[ward].shift > 0 ? "+1" : "−1") + ")"}{/if}</small>
			{/if}
		</div>
		<div class="fields">
			<label
				>Назначение
				<select
					value={house.title}
					on:change={(event) => purpose(uses[house.grade].indexOf(event.currentTarget.value) + 1)}>
					{#each [...new Set(uses[house.grade])] as name}
						<option value={name}>{name}</option>
					{/each}
				</select>
			</label>
			<label
				>Надземные этажи<input
					type="number"
					min="1"
					max="100"
					step="1"
					bind:value={house.floors}
					on:input={() => (custom = true)} /></label>
			<label
				>Состояние
				<select
					bind:value={house.wear}
					on:change={(event) => {
						house.wear = Number(event.currentTarget.value);
						custom = true;
						resetRepair();
					}}>
					{#each conditions as state, i}<option value={i}>{state.name} · {state.value}%</option>{/each}
				</select>
			</label>
			<label
				>Ширина фасада, {metric ? "м" : "футы"}<input
					type="number"
					min="0"
					step="any"
					bind:value={widthInput} /></label>
			<label
				>Глубина, {metric ? "м" : "футы"}<input
					type="number"
					min="0"
					step="any"
					bind:value={depthInput} /></label>
			<div class="checks">
				<label
					><input
						type="checkbox"
						bind:checked={house.cellar}
						on:change={() => (custom = true)} /> Подвал</label>
				<label
					><input
						type="checkbox"
						bind:checked={house.commercial} /> Коммерческое использование</label>
			</div>
		</div>
		<details>
			<summary
				>Площадь {geometry
					? "· участок " + fmt.format(plot * scale) + " " + unit + " · этажи " + fmt.format(space * scale) + " " + unit
					: ""}</summary>
			<div class="fields">
				<label
					>Участок, {unit}<input
						type="number"
						step="any"
						min="0"
						placeholder={fmt.format(footprintArea * scale)}
						bind:value={plotInput} /></label>
				<label
					>Все этажи вместе, {unit}<input
						type="number"
						step="any"
						min="0"
						placeholder={fmt.format(footprintArea * units * scale)}
						bind:value={spaceInput} /></label>
			</div>
			{#if house.cellar}<label
					><input
						type="checkbox"
						bind:checked={billCellar} /> Оценивать подвал как полноценный этаж</label
				>{/if}
			<small
				>По умолчанию участок равен площади первого этажа. Если ввести общую площадь вручную, планы масштабируются до
				средней площади этажа с сохранением пропорций фасада и глубины.</small>
		</details>
		<div class="actions">
			<button on:click={changeUnits}>{metric ? "Перейти к футам" : "Перейти к метрам"}</button>
			{#if spaceInput != null || plotInput != null}<button
					on:click={() => {
						plotInput = spaceInput = undefined;
					}}>Рассчитать по размерам</button
				>{/if}
		</div>
		{#if geometry}
			{#if spaceInput != null}<small
					>Для планов используется заданная общая площадь · {fmt.format((space * scale) / units)}
					{unit} на уровень.</small
				>{/if}
			<div class="actions">
				{#each Array.from({ length: house.floors + Number(house.cellar) }, (_, i) => i + Number(!house.cellar)) as level}
					<button
						aria-pressed={floor === level}
						on:click={() => (floor = level)}>{level ? "Этаж " + level : "Подвал"}</button>
				{/each}
			</div>
			{#if Math.min(width, depth) < 10 || Math.max(width / depth, depth / width) > 5}
				<small
					>Для очень узких и малых помещений план условный. Проверьте проходы и размеры лестницы перед игрой.</small>
			{/if}
			<WaterdeepPlan
				{house}
				{width}
				{depth}
				{seed}
				{metric}
				{floor}
				{title} />
			<div class="actions">
				<button
					class="roll"
					on:click={() => step(true)}>Оценить этот дом →</button>
				<button on:click={() => (seed += 1)}>Другая планировка</button>
			</div>
		{:else}
			<p role="alert">Укажите положительные размеры и площади. Число этажей — целое от 1 до 100.</p>
		{/if}
	{:else}
		<div class="result">
			<strong>{title}</strong>
			<div>{description}</div>
			<small
				>{conditions[house.wear].name} · участок {fmt.format(plot * scale)}
				{unit} · в расчёте {fmt.format(space * scale)}
				{unit}{house.commercial ? " · со сборами" : ""}</small>
		</div>
		<details>
			<summary>Аренда, содержание и налог</summary>
			<div class="fields">
				<label
					>Аренда, % цены в месяц<input
						type="number"
						min="0"
						step="any"
						bind:value={costs.rate} /></label>
				<label
					>Сдаваемая площадь, %<input
						type="number"
						min="0"
						max="100"
						step="any"
						bind:value={costs.share} /></label>
				<label
					>Содержание, % стройки в год без земли<input
						type="number"
						min="0"
						step="any"
						bind:value={costs.upkeep} /></label>
				<label
					>Прочие расходы, зм в месяц<input
						type="number"
						min="0"
						step="any"
						bind:value={costs.other} /></label>
				<label
					>Налог<select bind:value={fixed}
						><option value={false}>Оценка по стоимости</option><option value={true}>Назначенная сумма</option></select
					></label>
				{#if fixed}
					<label
						>Налог, зм в год<input
							type="number"
							min="0"
							step="any"
							bind:value={fixedTax} /></label>
				{:else}
					<label
						>Налог, % земли и здания в год<input
							type="number"
							min="0"
							step="any"
							bind:value={costs.tax} /></label>
				{/if}
			</div>
		</details>
		<details>
			<summary>Ремонт · {repair ?? "—"}% стоимости работ · простой {idle ?? "—"} мес.</summary>
			<div class="fields">
				<label
					>Ремонт, % стройки без земли<input
						type="number"
						min="0"
						step="any"
						bind:value={repair} /></label>
				<label
					>Простой в первый год, мес.<input
						type="number"
						min="0"
						max="12"
						step="any"
						bind:value={idle} /></label>
			</div>
			<button on:click={resetRepair}>По состоянию здания</button>
		</details>
		{#if valid}
			<div
				class="totals"
				aria-live="polite">
				<div>Покупка с землёй<strong>{money(result.purchase)}</strong></div>
				<div>Стройка с землёй<strong>{money(result.construction)}</strong></div>
				<div>Ремонт<strong>{money(result.repair)}</strong></div>
			</div>
			<small
				>Земля · {money(result.lot)}. Здание · {money(result.building)}. Сборы · {money(result.fee)}. Новая постройка
				без земли · {money(result.works)}.</small>
			<table>
				<thead><tr><th>Аренда и расходы</th><th>Сейчас</th><th>После ремонта</th></tr></thead>
				<tbody>
					{#each budget as [label, now, after]}
						<tr><th scope="row">{label}</th><td>{money(now)}</td><td>{money(after)}</td></tr>
					{/each}
				</tbody>
			</table>
			<div class="result">
				Первый год с учётом ремонта и простоя
				<strong>{money(result.first)}</strong>
				<small
					>Покупка и ремонт обойдутся в {money(result.purchase + result.repair)}. Цена покупки в доходах и расходах за
					год не учтена.</small>
			</div>
			<div class="actions">
				<button on:click={save}>Скачать описание и расчёт (.txt)</button>
				<button on:click={() => step(false)}>← К планам этого дома</button>
			</div>
		{:else}
			<p role="alert">
				Проверьте значения. Площади и число этажей должны быть положительными, ставки и расходы — от нуля, доля аренды —
				до 100%, простой — до 12 месяцев.
			</p>
		{/if}
	{/if}
</section>

<style>
	section {
		scroll-margin-top: 5rem;
		background: rgb(var(--brand-mist));
		color: rgb(var(--brand-ivory));
		padding: clamp(0.8rem, 3vw, 1.5rem);
		border-radius: 0.5rem;
		border-top: 3px solid rgb(var(--brand-gold));
		font-size: 1rem;
		line-height: 1.45;
		font-variant-numeric: tabular-nums;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 1rem;
		overflow-wrap: anywhere;
	}
	.fields,
	.totals {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr));
		gap: 0.8rem;
		align-items: end;
	}
	.totals {
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr));
		align-items: stretch;
	}
	.totals > div,
	.result {
		background: rgb(var(--brand-night));
		padding: 0.85rem 1rem;
		border-radius: 0.35rem;
	}
	strong {
		display: block;
		color: rgb(var(--brand-wave));
		font-size: 1.22rem;
		font-weight: 600;
	}
	label,
	small {
		display: block;
		font-size: 0.9rem;
	}
	select,
	input:not([type="checkbox"]),
	button {
		display: block;
		background: rgb(var(--brand-night));
		border: 1px solid rgb(var(--brand-gold) / 0.7);
		padding: 0.48rem 0.6rem;
		min-height: 44px;
		border-radius: 0.3rem;
		color: rgb(var(--brand-heading));
		font-size: 1rem;
	}
	input:not([type="checkbox"]),
	select {
		width: 100%;
		margin-top: 0.25rem;
	}
	.checks label {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		min-height: 2rem;
	}
	input[type="checkbox"] {
		width: 1.1rem;
		height: 1.1rem;
		accent-color: rgb(var(--brand-gold));
	}
	.actions {
		display: flex;
		gap: 0.7rem;
		align-items: center;
		flex-wrap: wrap;
	}
	button,
	select,
	summary {
		cursor: pointer;
	}
	button:hover,
	summary:hover {
		color: rgb(var(--brand-wave));
	}
	button.roll {
		background: #9f3026;
		color: white;
		border-color: transparent;
		font-weight: 600;
	}
	button.roll:hover {
		background: #862119;
	}
	button[aria-pressed="true"] {
		background: rgb(var(--brand-wave));
		color: rgb(var(--brand-night));
		font-weight: 600;
	}
	button:disabled {
		opacity: 0.55;
		cursor: default;
	}
	details {
		border-top: 1px solid rgb(var(--brand-gold) / 0.42);
		padding-top: 0.8rem;
	}
	details > :not(summary) {
		margin-top: 0.8rem;
	}
	summary {
		font-weight: 600;
	}
	table {
		width: 100%;
		table-layout: fixed;
		text-align: right;
		font-size: clamp(0.8rem, 2vw, 0.95rem);
	}
	th,
	td {
		padding: 0.45rem 0.2rem;
		border-bottom: 1px solid rgb(var(--brand-gold) / 0.35);
	}
	th:first-child {
		text-align: left;
		width: 40%;
	}
	tbody th {
		font-weight: 400;
	}
	tbody tr:last-child {
		color: rgb(var(--brand-wave));
		font-weight: 700;
	}
	@media print {
		button,
		.actions,
		details:not([open]) {
			display: none;
		}
	}
</style>
