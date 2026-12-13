<script lang="ts">
	import { useCompletion } from "@ai-sdk/svelte";

	const { complete, completion, isLoading, error } = useCompletion({
		api: "/api/qa"
	});

	export let title: string;
	export let author: string;
	let missingText = false;

	function summarize(event: SubmitEvent) {
		event.preventDefault();
		const body = document.querySelector<HTMLElement>("[data-article-body]")?.innerText.trim();
		missingText = !body;
		if (body && !$isLoading) void complete(JSON.stringify({ body, data: { title, author } }));
	}

	const icon = `<svg  xmlns="http://www.w3.org/2000/svg"  width="32"  height="32"  viewBox="0 0 24 24"  fill="none"  stroke="currentColor"  stroke-width="2"  stroke-linecap="round"  stroke-linejoin="round"  class="icon icon-tabler icons-tabler-outline icon-tabler-ai"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M8 16v-6a2 2 0 1 1 4 0v6" /><path d="M8 13h4" /><path d="M16 8v8" /></svg>`;
</script>

<div class="grid gap-2 pb-2">
	{#if $completion}
		<h3>Краткое содержание статьи</h3>
		<div class="prose rounded border border-brand-ivory px-4 font-sans text-brand-heading">
			<p>{@html $completion}</p>
		</div>
	{:else}
		<form on:submit={summarize}>
			<span class="font-sans text-sm">Нет времени читать всю статью?</span>
			<button
				type="submit"
				disabled={$isLoading}
				class="flex items-center rounded bg-brand-crimson p-2 font-sans text-sm font-medium text-white">
				{@html icon} <span class="ml-0.5">Резюмировать</span></button>
			{#if missingText || $error}
				<p role="alert">Не удалось подготовить краткое содержание статьи.</p>
			{/if}
		</form>
	{/if}
</div>
