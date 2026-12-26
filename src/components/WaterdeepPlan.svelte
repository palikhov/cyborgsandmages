<script lang="ts">
	import { floorPlan } from "../utils/waterdeepPlans";
	import { sqm } from "../utils/waterdeepBuildings";
	import type { Grade } from "../utils/waterdeepBuildings";
	export let house: { grade: Grade; floors: number; cellar: boolean; use: number };
	export let width: number;
	export let depth: number;
	export let seed: number;
	export let metric: boolean;
	export let floor: number;
	export let title: string;
	let drawing: SVGSVGElement;
	const fmt = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 2 });
	$: plan = floorPlan(house, width, depth, floor, seed);
	$: label = floor ? "Этаж " + floor : "Подвал";
	$: size = Math.max(width, depth);
	$: pad = size * 0.105;
	$: line = Math.min(0.46, size * 0.011);
	$: door = plan.doorSize;
	$: font = Math.min(size * 0.042, 2.5);
	$: units = metric ? "м²" : "фут²";
	$: scale = metric ? sqm : 1;
	$: span = metric ? 0.3048 : 1;
	$: hallCenter = plan.left + plan.hall / 2;
	$: passage = plan.stair ? "Холл и лестница" : "Прихожая";
	$: dims = fmt.format(width * span) + " × " + fmt.format(depth * span) + (metric ? " м" : " футов");
	function download() {
		const copy = drawing.cloneNode(true) as SVGSVGElement;
		copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
		const legend = [
			title + " · " + label,
			dims + " · клетка 5 футов",
			...plan.rooms.map(
				(room, i) => i + 1 + ". " + room.name + " · " + fmt.format(room.w * room.h * scale) + " " + units
			),
			passage + " · " + fmt.format(plan.hall * depth * scale) + " " + units
		];
		const textSize = Math.max(size * 0.035, 1);
		const sheetWidth = Math.max(width + 2 * pad, textSize * 30);
		const sheetHeight = depth + 2 * pad + textSize * 1.6 * legend.length;
		copy.setAttribute("viewBox", [-pad, -pad, sheetWidth, sheetHeight].join(" "));
		copy.setAttribute("width", "1200");
		copy.setAttribute("height", String(Math.round((1200 * sheetHeight) / sheetWidth)));
		copy.querySelector("rect")?.setAttribute("width", String(sheetWidth));
		copy.querySelector("rect")?.setAttribute("height", String(sheetHeight));
		legend.forEach((text, i) => {
			const line = document.createElementNS("http://www.w3.org/2000/svg", "text");
			line.setAttribute("x", "0");
			line.setAttribute("y", String(depth + pad + (i + 0.85) * textSize * 1.6));
			line.setAttribute("font-size", String(textSize));
			line.textContent = text;
			copy.append(line);
		});
		const link = document.createElement("a");
		link.href = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copy)], { type: "image/svg+xml" }));
		link.download = title + " — " + label + ".svg";
		link.click();
		setTimeout(() => URL.revokeObjectURL(link.href), 1000);
	}
</script>

<div class="sheet">
	<div class="drawing">
		<svg
			xmlns="http://www.w3.org/2000/svg"
			bind:this={drawing}
			viewBox={[-pad, -pad, width + 2 * pad, depth + 2 * pad].join(" ")}
			font-family="Arial, sans-serif"
			fill="#362f26"
			role="img"
			aria-label={title + " · " + label + " · " + dims}>
			<rect
				x={-pad}
				y={-pad}
				width={width + 2 * pad}
				height={depth + 2 * pad}
				fill="#f8f1df" />
			<defs>
				<pattern
					id="wd-grid"
					width="5"
					height="5"
					patternUnits="userSpaceOnUse">
					<path
						d="M5 0H0V5"
						stroke="#857660"
						stroke-width=".105"
						stroke-dasharray=".34 .22"
						fill="none" />
				</pattern>
				<g id="wd-table"
					><rect
						x=".4"
						y=".4"
						width="3.2"
						height="1.6"
						rx=".22" /><circle
						cx="1.2"
						cy="2.55"
						r=".43" /><circle
						cx="2.8"
						cy="2.55"
						r=".43" /></g>
				<g id="wd-crates"
					><path d="M0 0h1.8v1.8H0zM0 0l1.8 1.8M0 1.8L1.8 0M2.2 0H4v1.8H2.2zM2.2 0L4 1.8M4 0L2.2 1.8" /></g>
				<g id="wd-bed"
					><rect
						width="4"
						height="2.4"
						rx=".24" /><rect
						x=".2"
						y=".25"
						width=".8"
						height="1.9"
						fill="#fffae9"
						rx=".13" /><path d="M1.35 0v2.4" /></g>
				<g id="wd-counter"><path d="M0 0H4v1H1v1.6H0Z" /></g>
				<g id="wd-shelves"><path d="M0 0H4v1.6H0ZM1 0v1.6M2 0v1.6M3 0v1.6" /></g>
				<g id="wd-altar"
					><path d="M.3 2.5h3.4V1.1Q2 -1 .3 1.1Z" /><circle
						cx="2"
						cy="1.5"
						r=".5" /></g>
			</defs>
			<g transform={plan.mirrored ? "translate(" + width + " 0) scale(-1 1)" : ""}>
				<rect
					{width}
					height={depth}
					fill="#dfe8db" />
				{#each plan.rooms as room, i}
					<rect
						x={room.x}
						y={room.y}
						width={room.w}
						height={room.h}
						fill={room.right ? "#eadabc" : i % 2 ? "#f0e3c9" : "#fff6e4"} />
				{/each}
				<rect
					{width}
					height={depth}
					fill="url(#wd-grid)" />
				{#each plan.rooms as room}
					{@const wall = room.right ? room.x : room.w}
					{@const start = room.door - door / 2}
					{@const prop = Math.min(1.55, room.w / 8, room.h / 9)}
					{@const rows = Math.min(7, Math.floor((room.h - 2) / 5))}
					<path
						d={"M" +
							room.x +
							" " +
							room.y +
							"h" +
							room.w +
							"M" +
							wall +
							" " +
							room.y +
							"V" +
							start +
							"m0 " +
							door +
							"V" +
							(room.y + room.h)}
						stroke="#473d30"
						stroke-width={line}
						fill="none" />
					<g
						transform={"translate(" + wall + " " + start + ") scale(" + (room.right ? 1 : -1) + " 1)"}
						stroke="#84552e"
						fill="none">
						<path
							d={"M0 0H" + door}
							stroke-width={line * 0.65} />
						<path
							d={"M" + door + " 0A" + door + " " + door + " 0 0 1 0 " + door}
							stroke-width={line * 0.33} />
					</g>
					<g
						fill="#cfaf78"
						stroke="#735139"
						stroke-width=".12">
						<use
							href={"#wd-" + room.furniture}
							transform={"translate(" +
								(room.right ? room.x + room.w - prop * 4.6 : prop * 0.6) +
								" " +
								(room.y + 0.55 * prop) +
								") scale(" +
								prop +
								")"} />
						{#if room.w >= 14 && room.h >= 13}
							{#if room.name === "Зал молитв" || room.name === "Зал собраний"}
								{#each Array(rows) as _, j}
									{#each [0.09, 0.62] as offset}
										<rect
											x={room.x + room.w * offset}
											y={room.y + room.h * (0.27 + (j * 0.66) / rows)}
											width={room.w * 0.23}
											height="1.3" />
									{/each}
								{/each}
							{:else if room.furniture === "crates" || room.furniture === "shelves"}
								{#each Array(rows) as _, j}
									<use
										href={"#wd-" + room.furniture}
										x={room.right ? room.x + room.w - 4.6 : 0.65}
										y={room.y + room.h * (0.3 + (j * 0.63) / rows)} />
								{/each}
							{:else if room.w >= 18 && room.h >= 18}
								<rect
									x={room.x + room.w * 0.23}
									y={room.y + room.h * 0.36}
									width={room.w * 0.53}
									height={room.h * 0.45}
									rx=".6"
									fill="#dbe1cc"
									stroke="#919074" />
								<rect
									x={room.x + room.w * 0.25}
									y={room.y + room.h * 0.38}
									width={room.w * 0.49}
									height={room.h * 0.41}
									fill="none"
									stroke="#919074" />
							{/if}
						{/if}
					</g>
				{/each}
				{#if plan.stair}
					<g
						transform={"translate(" + plan.left + " 0)"}
						stroke="#435e58"
						stroke-width={line * 0.54}
						fill="#f2efdd">
						<rect
							width={plan.hall}
							height={plan.stair} />
						{#each Array(10) as _, i}
							<path d={"M0 " + plan.stair * (0.19 + i * 0.081) + "h" + plan.hall} />
						{/each}
						<path
							d={"M" + plan.hall / 2 + " " + plan.stair * 0.19 + "V" + plan.stair}
							stroke-width={line} />
						<path
							d={"M" +
								plan.hall * 0.25 +
								" " +
								plan.stair * 0.9 +
								"V" +
								plan.stair * 0.095 +
								"H" +
								plan.hall * 0.75 +
								"V" +
								plan.stair * 0.9}
							fill="none"
							stroke-width={line * 0.87} />
						<path
							d={"M" +
								plan.hall * 0.62 +
								" " +
								plan.stair * 0.8 +
								"l" +
								plan.hall * 0.13 +
								" " +
								plan.stair * 0.12 +
								" " +
								plan.hall * 0.13 +
								" " +
								-plan.stair * 0.12}
							fill="#435e58" />
					</g>
				{/if}
				<path
					d={"M0 0H" + width + "V" + depth + "H0Z"}
					fill="none"
					stroke="#382f28"
					stroke-width={line * 1.75} />
				{#if floor === 1}
					<g transform={"translate(" + (hallCenter - door / 2) + " " + depth + ")"}>
						<path
							d={"M0 0h" + door}
							stroke="#f8f1df"
							stroke-width={line * 2} />
						<path
							d={"M0 0V-" + door + "A" + door + " " + door + " 0 0 1 " + door + " 0"}
							stroke="#84552e"
							stroke-width={line * 0.48}
							fill="none" />
					</g>
				{/if}
				{#if floor}
					{#each plan.rooms as room}
						{#each [0, depth] as y}
							{#if y === 0 ? room.y === 0 : room.y + room.h >= depth - 0.001}
								<rect
									x={room.x + room.w * 0.3}
									y={y - line * 0.66}
									width={room.w * 0.4}
									height={line * 1.32}
									fill="#c1ede6"
									stroke="#305b59"
									stroke-width={line * 0.25} />
							{/if}
						{/each}
					{/each}
				{/if}
			</g>
			<g
				text-anchor="middle"
				font-size={font}
				font-weight="bold">
				<text
					x={width / 2}
					y={-pad * 0.35}>ДВОР</text>
				<text
					x={width / 2}
					y={depth + pad * 0.72}>УЛИЦА</text>
				{#each plan.rooms as room, i}
					{@const cx = room.x + room.w * (room.right ? 0.57 : 0.43)}
					{@const radius = Math.min(font * 0.85, room.w * 0.18, room.h * 0.18)}
					<g transform={"translate(" + (plan.mirrored ? width - cx : cx) + " " + (room.y + room.h * 0.59) + ")"}>
						<circle
							r={radius}
							fill="#67422c" />
						<text
							y={radius * 0.38}
							font-size={radius * 1.1}
							fill="#fffaf0">{i + 1}</text>
					</g>
				{/each}
			</g>
		</svg>
	</div>
	<div>
		<b>{label} · {dims}</b>
		<div class="note">Клетка 5 × 5 футов</div>
		<ol>
			{#each plan.rooms as room, i}
				<li><span>{i + 1}</span>{room.name}<em>{fmt.format(room.w * room.h * scale)} {units}</em></li>
			{/each}
		</ol>
		<div>{passage} · {fmt.format(plan.hall * depth * scale)} {units}</div>
		<button on:click={download}>Скачать план этажа (.svg)</button>
	</div>
</div>

<style>
	.sheet {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 17rem), 1fr));
		align-items: center;
		gap: 1rem;
		font-size: 0.91rem;
	}
	.drawing {
		background: #f8f1df;
		border-radius: 0.35rem;
	}
	svg {
		display: block;
		width: 100%;
		max-height: 32rem;
	}
	ol {
		margin: 0.7rem 0;
		padding: 0;
	}
	li {
		display: flex;
		gap: 0.5rem;
		align-items: baseline;
		padding: 0.4rem 0;
		border-bottom: 1px solid rgb(var(--brand-gold) / 0.33);
	}
	span {
		flex: none;
		line-height: 1.4rem;
		text-align: center;
		min-width: 1.4rem;
		border-radius: 50%;
		color: #fffaf0;
		background: #67422c;
	}
	em {
		margin-left: auto;
		text-align: right;
		font-style: normal;
		flex: none;
	}
	b {
		color: rgb(var(--brand-heading));
		font-size: 1rem;
	}
	.note {
		font-size: 0.83rem;
	}
	button {
		margin-top: 0.9rem;
		border: 1px solid rgb(var(--brand-gold));
		padding: 0.5rem 0.8rem;
		border-radius: 0.3rem;
		min-height: 44px;
		color: rgb(var(--brand-heading));
		cursor: pointer;
	}
	button:hover {
		color: rgb(var(--brand-wave));
	}
</style>
