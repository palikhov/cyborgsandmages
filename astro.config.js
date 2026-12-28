import { defineConfig, envField } from "astro/config";
import { readdirSync } from "node:fs";

import Icons from "unplugin-icons/vite";
import mdx from "@astrojs/mdx";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypeSlug from "rehype-slug";
import sitemap from "@astrojs/sitemap";
import svelte from "@astrojs/svelte";
import tailwind from "@astrojs/tailwind";
import node from "@astrojs/node";
import vercel from "@astrojs/vercel";

import { isIndexablePath } from "./src/utils/indexing.ts";
import { pageHref } from "./src/utils/pageHref.ts";
import { partCount, previewPath } from "./src/utils/randomArticles.ts";
import { reportRenderSize } from "./scripts/report-render-size.mjs";
import { articleImages } from "./scripts/article-images.mjs";
import { wordpressHref } from "./scripts/wordpress-links.mjs";
import { sitemapCopier } from "./sitemap-copier.ts";

const contabo = process.env.CNM_TARGET === "contabo";
const illustrations = articleImages();
const singlePages = new Set(
	readdirSync(new URL("./src/content/singles/", import.meta.url))
		.filter(name => name.endsWith(".mdx"))
		.map(name => "/" + name.slice(0, -4))
);

function prepareStaticMarkup() {
	return function visit(node) {
		if (node.tagName === "a" && typeof node.properties?.href === "string" && node.properties.download == null) {
			node.properties.href = pageHref(wordpressHref(node.properties.href), singlePages);
		}
		// Open static files directly. ClientRouter would fetch them as HTML first.
		if (node.tagName === "a" && /^\/(?:files\/|images\/|wp-content\/uploads\/|rss\.xml(?:[?#]|$))/.test(node.properties?.href)) {
			node.properties["data-astro-reload"] = "";
		}
		// Static MDX bypasses the JSX conversion of Markdown table alignment to inline CSS.
		if ((node.tagName === "th" || node.tagName === "td") && node.properties?.align) {
			const { align, style } = node.properties;
			if (!style && ["left", "center", "right"].includes(align)) {
				node.properties.style = `text-align:${align}`;
				delete node.properties.align;
			}
		}
		node.children?.forEach(visit);
	};
}

// https://astro.build/config
export default defineConfig({
	site: "https://cyborgsandmages.com",
	output: "static",
	// Preload on a mouse press in BaseLayout. Hover prefetch causes a second HTML request on click.
	prefetch: false,
	adapter: contabo ? node({ mode: "standalone" }) : vercel({
		// Analytics.astro owns both the script and pageviews, including client navigation.
		includeFiles: Array.from({ length: partCount }, (_, part) => `dist/client${previewPath(part)}`)
	}),
	env: {
		schema: {
			GROQ_KEY: envField.string({ context: "server", access: "secret" })
		}
	},

	integrations: [
		illustrations.integration,
		{
			name: "static-images",
			hooks: {
				"astro:config:setup": ({ command, updateConfig, injectRoute }) => {
					if (command === "dev") {
						injectRoute({ pattern: "/search-index.json", entrypoint: "./src/dev/search-index.ts" });
					}
					// Every HTML page is prerendered. Keep Sharp for builds and local development only.
					if (command === "build") {
						updateConfig({ image: { endpoint: { entrypoint: "./src/staticImageEndpoint.ts" } } });
					}
				}
			}
		},
		svelte(),
		mdx({
			// Collapse static markup while keeping components supplied by the page templates dynamic.
			optimize: {
				ignoreElementNames: ["Aside", "Verse", "Link", "File", "Youtube", "Creature", "Item", "Generator"]
			},
			remarkRehype: {
				footnoteLabel: "Примечания"
			},
			rehypePlugins: [
				illustrations.rehype,
				prepareStaticMarkup,
				rehypeSlug,
				[
					rehypeAutolinkHeadings,
					{
						behavior: "append",
						test: ["h2", "h3"]
					}
				]
			],
			extendDefaultPlugins: true,
			syntaxHighlight: false
		}),
		// Import Tailwind alongside the other shared styles in BaseLayout.
		tailwind({ applyBaseStyles: false }),
		{
			name: "summary-on-submit",
			hooks: {
				"astro:config:setup": ({ addClientDirective }) => {
					addClientDirective({ name: "summary", entrypoint: "./src/utils/summaryOnSubmit.ts" });
				}
			}
		},
		sitemap({ filter: (page) => isIndexablePath(new URL(page).pathname) }),
		sitemapCopier(contabo ? undefined : "./.vercel/output/static"),
		!contabo && {
			name: "render-size",
			hooks: {
				"astro:build:done": ({ logger }) => reportRenderSize(logger, partCount)
			}
		}
	],
	vite: {
		plugins: [
			{
				name: "lora-arrow-fallback",
				enforce: "pre",
				transform(css, id) {
					if (!id.endsWith("/@fontsource-variable/lora/index.css")) return;
					// Lora 5.1.1 advertises both arrows in math and symbols, but neither
					// WOFF2 contains them. Use the existing fallback without two downloads.
					return css.replaceAll("U+2190,U+2192,", "");
				}
			},
			Icons({
				compiler: "astro",
				scale: 1.5
			})
		]
	}
});
