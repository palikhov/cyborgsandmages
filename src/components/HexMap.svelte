<script lang="ts">
	import type { arrange } from "../utils/sevenHexes";

	export let sites: ReturnType<typeof arrange>;
	export let selected: number;
	export let choose: (index: number) => void;
	export let drawing: SVGSVGElement;

	// Centre first, then clockwise from the north-west.
	const positions = [[330,290], [240,134], [420,134], [510,290], [420,446], [240,446], [150,290]];
	const washes = {
		village: "#edca87", tower: "#d8c7a3", wood: "#adbf94", peak: "#c5cec1",
		lake: "#a5ccbf", tomb: "#c4be96", abbey: "#e8bd92"
	};
	const hex = "0,-104 90,-52 90,52 0,104 -90,52 -90,-52";
</script>

<div class="atlas">
	<!-- The exported sheet contains only the landscape. Controls and GM text stay outside it. -->
	<svg bind:this={drawing} xmlns="http://www.w3.org/2000/svg" width="660" height="580"
		viewBox="0 0 660 580" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">
		<defs>
			<radialGradient id="paper">
				<stop stop-color="#fff4d3" />
				<stop offset=".8" stop-color="#f1dfb4" />
				<stop offset="1" stop-color="#dec598" />
			</radialGradient>
			<pattern id="hatching" patternUnits="userSpaceOnUse" width="5" height="5">
				<path d="M0 5 5 0" stroke="#54371e" opacity=".22" stroke-width=".85" />
			</pattern>
			<pattern id="dots" patternUnits="userSpaceOnUse" width="37" height="27">
				<path d="M2 4h1m11 8h2m8 11h1M30 8h.5M8 20h.5" stroke="#6a4c2a" opacity=".22" />
			</pattern>
			<g id="spruce">
				<path d="M0 1V-12" stroke-width="3" />
				<path d="M0-36-8-21-4-22-11-12-6-13-13-4Q0 0 13-5L6-14 10-13 4-22 7-22Z" fill="#688668"/>
				<path d="M0-32 1-21-2-15 2-16 0-5 10-6 3-15 7-15 2-23 5-23Z" fill="#345d52" stroke="none"/>
			</g>
			<g id="copse">
				<use href="#spruce" transform="translate(0 -6) scale(.9)" />
				<use href="#spruce" transform="translate(-12 0) scale(.62)" />
				<use href="#spruce" transform="translate(10 2) scale(.73)" />
			</g>
			<g id="spire">
				<path d="M-12 0V-51H12V0" fill="#ffedc0" />
				<path d="M3-51H12V0H3Z" fill="#be9666" stroke="none" />
				<path d="M-16-51 0-84 16-51Z" fill="#b54d32" />
				<path d="M0-83 4-52H15Z" fill="#78362c" stroke="none" />
				<path d="M0-83V-100M1-99Q8-103 20-97L1-92Z" fill="#ad3420" />
				<path d="M-4-33V-41Q0-50 4-41V-33Z" fill="#433b2d" />
				<path d="M-11-27h8m6 6h7m-19 6h4" stroke-width="1" />
			</g>
			<g id="house">
				<path d="M-18 0V-22L-5-39H9L22-22V0Z" fill="#ffefc4"/>
				<path d="M7-21H22V0H7Z" fill="#b58c5f"/>
				<path d="M-21-21-6-41H11L26-21H6L-6-40Z" fill="#b54d32" />
				<path d="M-9 0V-13H-3V0M13-14h3v5h-3Z" fill="#523e2e" />
			</g>
			<g id="crag">
				<path d="M-52 0-22-36-14-40 1-76 18-47 21-37 49 0" fill="#faf1d5"/>
				<path d="M1-74-2-43 5-46-6-16 7-23 2-4 47-1 20-37 17-46Z" fill="#849c98" stroke="none"/>
				<path d="M-45-7-23-32-30-18-11-38-20-19M-14-40-5-46 2-39 8-49 18-46M12-32 26-9M13-24 18-11M7-19 10-11" fill="none" stroke-width="1.5"/>
			</g>
			<g id="waves" fill="none" stroke="#467b77" stroke-width="1.7">
				<path d="M-17 0q4 4 8 0t8 0t8 0t8 0M-8 7q4 4 8 0t8 0"/>
			</g>
			<g id="birds" fill="none" stroke-width="1.8">
				<path d="M-16 0q6-1 9 5 2-7 9-8M3-7q4-1 6 3 1-5 7-6" />
			</g>
			<g id="corner" stroke="#835629" fill="none">
				<path d="M0 55V0H55M0 36Q7 10 25 10C41 10 29 24 26 16M36 0Q10 7 10 25C10 41 24 29 16 26" />
				<path d="M4 4 12 6 6 12Z" fill="#835629"/>
			</g>
			<g id="rose">
				<path d="M-7 0 0-44 7 0" fill="#ffefc4"/>
				<path d="M0-44V0H7Z" fill="#84462d"/>
			</g>
		</defs>
		<rect width="660" height="580" fill="url(#paper)" />
		<rect width="660" height="580" fill="url(#dots)" />
		<g fill="none" stroke="#855d36">
			<rect x="10" y="10" width="640" height="560" stroke-width="2" />
			<rect x="15" y="15" width="630" height="550" stroke-width=".8" />
			<use href="#corner" x="15" y="15" />
			<use href="#corner" transform="translate(645 15) rotate(90)" />
			<use href="#corner" transform="translate(645 565) rotate(180)" />
			<use href="#corner" transform="translate(15 565) rotate(270)" />
			<g transform="translate(84 105)">
				<circle r="32"/><circle r="28" stroke-dasharray="1 4" />
				{#each [45,135,225,315] as angle}
					<use href="#rose" transform="rotate({angle}) scale(.65)" />
				{/each}
				{#each [0,90,180,270] as angle}
					<use href="#rose" transform="rotate({angle})" />
				{/each}
				<circle r="5" fill="#ffefc4"/>
				<text y="-49" text-anchor="middle" font-family="Georgia,serif" font-size="18" fill="#684326" stroke="none">С</text>
			</g>
		</g>
		<g stroke="#826a43" opacity=".62">
			<use href="#birds" x="559" y="93"/><use href="#birds" x="589" y="119"/>
			<use href="#birds" x="91" y="480"/>
			<use href="#waves" x="555" y="489"/><use href="#waves" x="585" y="468"/>
		</g>
		{#each sites as site, i}
			<g transform="translate({positions[i][0]} {positions[i][1]})" stroke="#493c2c" stroke-width="2.3">
				<polygon points={hex} fill={washes[site.place]} />
				<polygon points={hex} fill="url(#dots)" />
				<polygon points={hex} transform="scale(.94)" stroke-width=".9" opacity=".52" fill="none" stroke-dasharray="2 4"/>
				<path d="M-67 30q48-34 122-12l16 14-63 13Z" fill="url(#hatching)" stroke="none" />
				<path d="M-68 30q31-17 61-11t69 3M-53 36h25m26 5h20m10-7h26" fill="none" stroke-width="1.6" />
				{#if site.place === "village"}
					<use href="#copse" x="-46" y="15" />
					<use href="#spruce" x="52" y="17" />
					<use href="#spire" transform="translate(7 14) scale(.82)"/>
					<use href="#house" x="-22" y="23" />
					<use href="#house" transform="translate(27 27) scale(.86)"/>
					<use href="#birds" x="-40" y="-36"/>
				{:else if site.place === "tower"}
					<use href="#copse" x="-44" y="21" />
					<path d="M-23 21-18-36H18L23 21Z" fill="#f7dfad"/>
					<path d="M6 19V-35H17L21 20Z" fill="#bf9569" stroke="none"/>
					<path d="M-18-35-25-42V-55H-15V-48H-5V-55H5V-48H15V-55H25V-42L18-35Z" fill="#f9e5ba"/>
					<path d="M0-55V-78Q12-84 30-76L0-69" fill="#ae4228"/>
					<path d="M-7 21V6Q0-5 7 6V21ZM-3-14V-24Q0-30 3-24V-14Z" fill="#4d4235"/>
					<path d="M-18-7h10m19-6h8m-33-16h5m20 36h9M-20-41h40" stroke-width="1.5"/>
					<use href="#spruce" x="42" y="26" />
					<use href="#birds" x="47" y="-26"/>
				{:else if site.place === "wood"}
					{#each [[-36,0,1],[3,-5,1.85],[36,-1,1.2],[-25,18,1.5],[19,19,1.35],[-52,24,.9],[50,27,.8],[-3,31,1.2]] as tree}
						<use href="#spruce" transform="translate({tree[0]} {tree[1]}) scale({tree[2]})" />
					{/each}
					<use href="#birds" x="-39" y="-46"/>
				{:else if site.place === "peak"}
					<use href="#crag" transform="translate(-29 12) scale(.82)"/>
					<use href="#crag" transform="translate(11 18) scale(1.14)"/>
					<use href="#crag" transform="translate(44 21) scale(.56)"/>
					<use href="#copse" transform="translate(-44 27) scale(.68)" />
				{:else if site.place === "lake"}
					<use href="#waves" x="-45" y="-14"/><use href="#waves" x="49" y="0"/>
					<path d="M-41 8Q-3 13 41 6L24 23H-24Z" fill="#a96639"/>
					<path d="M0 9V-64L21-60 0-54" fill="#bc4028"/>
					<path d="M-5-52Q-37-27-37 2L-5 4ZM5-44 32 0H5Q17-19 5-44Z" fill="#fff2c9"/>
					<use href="#birds" x="39" y="-39"/>
					<use href="#waves" x="-20" y="28"/><use href="#waves" x="31" y="27"/>
				{:else if site.place === "tomb"}
					<use href="#spruce" x="-47" y="5"/><use href="#copse" x="37" y="1"/>
					<path d="M-65 24Q-4-68 66 25Q0 17-65 24Z" fill="#91a16c"/>
					<path d="M-20 23V-9H21V23Z" fill="#39362a"/>
					<path d="M-28 23-24-13H-12L-14 24ZM12 24 10-12 23-13 28 25ZM-34-13-31-27 15-30 32-24 33-12Z" fill="#edd7a9"/>
					<path d="M-21 20-19-6M20 20 17-4M-10-21H6" stroke-width="1.4"/>
					<use href="#birds" x="-18" y="-50"/>
				{:else}
					<use href="#spire" transform="translate(-27 20) scale(.83)" />
					<use href="#spire" transform="translate(27 20) scale(.83)" />
					<path d="M-23 25V-14L0-42 23-14V25Z" fill="#ffefc4"/>
					<path d="M-28-14 0-48 28-14H21L0-39-21-14Z" fill="#aa462d"/>
					<circle cy="-17" r="6" fill="#79948b"/>
					<path d="M-7 25V8Q-7 4 0-1Q7 4 7 8V25Z" fill="#493c2c"/>
					<use href="#spruce" x="-50" y="26"/><use href="#spruce" x="50" y="26"/>
				{/if}
				<circle cy="62" r="19" fill="#293f3a" stroke="#fff0c5"/>
				<text y="70" text-anchor="middle" font-family="Georgia,serif" font-weight="bold" font-size="25" fill="#fff2cd" stroke="none">{i + 1}</text>
			</g>
		{/each}
	</svg>
	{#each sites as site, i}
		<button
			type="button"
			style:left="{(positions[i][0] - 90) / 660 * 100}%"
			style:top="{(positions[i][1] - 104) / 580 * 100}%"
			aria-label="Гекс {i + 1}. {site.title}"
			aria-pressed={selected === i}
			title={site.title}
			on:click={() => choose(i)}>
			<svg viewBox="-90 -104 180 208" aria-hidden="true">
				<polygon points={hex} transform="scale(.955)" fill="none" stroke="currentColor" stroke-width="7" />
			</svg>
		</button>
	{/each}
</div>

<style>
	.atlas { position: relative; overflow: hidden; border-radius: 6px; }
	svg { display: block; width: 100%; height: auto; }
	button {
		position: absolute;
		width: calc(100% * 180 / 660);
		height: calc(100% * 208 / 580);
		clip-path: polygon(50% 0, 100% 25%, 100% 75%, 50% 100%, 0 75%, 0 25%);
		color: transparent;
	}
	button:hover { color: #805729; background: #fff4cf40; }
	button[aria-pressed="true"] { color: #a42b18; }
	button:focus-visible { color: #003c67; background: #ffffff35; }
</style>
