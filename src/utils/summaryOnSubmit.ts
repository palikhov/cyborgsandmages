import type { ClientDirective } from "astro";

declare global {
	namespace Astro {
		interface ClientDirectives {
			"client:summary"?: boolean;
		}
	}
}

// Listen to the server-rendered form so keyboard and pointer activation work alike.
const summaryOnSubmit: ClientDirective = (load, _options, island) => {
	const form = island.querySelector("form");
	if (!form) return;

	let busy = false;
	let error: HTMLElement | undefined;
	form.addEventListener("submit", async function activate(event) {
		event.preventDefault();
		event.stopPropagation();
		if (busy) return;
		busy = true;
		error?.remove();
		const button = form.querySelector("button");
		if (button) button.disabled = true;
		try {
			const hydrate = await load();
			if (!island.isConnected) return;
			await hydrate();
		} catch {
			error = document.createElement("p");
			error.setAttribute("role", "alert");
			error.textContent = "Не удалось загрузить форму. Обновите страницу и попробуйте ещё раз.";
			form.append(error);
			return;
		} finally {
			busy = false;
			if (button) button.disabled = false;
		}

		// Svelte now owns the form. Forward the first submit exactly once.
		form.removeEventListener("submit", activate);
		if (island.isConnected) island.querySelector("form")?.requestSubmit();
	});
};

export default summaryOnSubmit;
