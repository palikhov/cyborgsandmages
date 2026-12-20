import { defineConfig, envField } from "astro/config";

import Icons from "unplugin-icons/vite";
import mdx from "@astrojs/mdx";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypeSlug from "rehype-slug";
import sitemap from "@astrojs/sitemap";
import svelte from "@astrojs/svelte";
import tailwind from "@astrojs/tailwind";
import vercel from "@astrojs/vercel";

import { isIndexablePath } from "./src/utils/indexing.ts";
import { partCount, previewPath } from "./src/utils/randomArticles.ts";
import { reportRenderSize } from "./scripts/report-render-size.mjs";
import { articleImages } from "./scripts/article-images.mjs";
import { sitemapCopier } from "./sitemap-copier.ts";

const illustrations = articleImages();

// Static MDX bypasses the JSX conversion of Markdown table alignment to inline CSS.
function preserveTableAlignment() {
	return function visit(node) {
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
	adapter: vercel({
		includeFiles: Array.from({ length: partCount }, (_, part) => `dist/client${previewPath(part)}`),
		webAnalytics: {
			enabled: true
		}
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
				preserveTableAlignment,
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
		tailwind(),
		sitemap({ filter: (page) => isIndexablePath(new URL(page).pathname) }),
		sitemapCopier(),
		{
			name: "render-size",
			hooks: {
				"astro:build:done": ({ logger }) => reportRenderSize(logger, partCount)
			}
		}
	],
	vite: {
		plugins: [
			Icons({
				compiler: "astro",
				scale: 1.5
			})
		]
	}
});
