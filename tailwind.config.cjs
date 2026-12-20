const defaultTheme = require("tailwindcss/defaultTheme");

/** @type {import('tailwindcss').Config} */
module.exports = {
	// Article styling lives in templates and typography. Keep scanning other MDX collections.
	content: ["./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}", "!./src/content/posts/**/*.{md,mdx}"],
	theme: {
		extend: {
			fontFamily: {
				sans: ["Inter Variable", ...defaultTheme.fontFamily.sans],
				serif: ["Lora Variable", ...defaultTheme.fontFamily.serif]
			},
			colors: {
				brand: {
					heading: "rgb(var(--brand-heading) / <alpha-value>)",
					ivory: "rgb(var(--brand-ivory) / <alpha-value>)",
					gold: "rgb(var(--brand-gold) / <alpha-value>)",
					crimson: "#b91c1c",
					wave: "rgb(var(--brand-wave) / <alpha-value>)",
					mist: "rgb(var(--brand-mist) / <alpha-value>)",
					night: "rgb(var(--brand-night) / <alpha-value>)"
				}
			},
			typography: ({ theme }) => ({
				DEFAULT: {
					css: {
						// Resolve opacity here so CSS variables never contain Tailwind's <alpha-value> placeholder.
						"--tw-prose-body": theme("colors.brand.ivory / 1"),
						"--tw-prose-headings": theme("colors.brand.ivory / 1"),
						"--tw-prose-lead": theme("colors.brand.gold / 1"),
						"--tw-prose-links": theme("colors.brand.wave / 1"),
						"--tw-prose-bold": theme("colors.brand.heading / 1"),
						"--tw-prose-counters": theme("colors.brand.gold / 1"),
						"--tw-prose-bullets": theme("colors.brand.gold / 1"),
						"--tw-prose-hr": theme("colors.brand.gold / 1"),
						"--tw-prose-quotes": theme("colors.brand.ivory / 1"),
						"--tw-prose-quote-borders": theme("colors.brand.gold / 1"),
						"--tw-prose-captions": theme("colors.brand.gold / 1"),
						"--tw-prose-code": theme("colors.brand.heading / 1"),
						"--tw-prose-pre-code": theme("colors.white"),
						"--tw-prose-pre-bg": theme("colors.brand.mist / 1"),
						"--tw-prose-th-borders": theme("colors.brand.ivory / 1"),
						"--tw-prose-td-borders": theme("colors.brand.gold / 1")
					}
				}
			})
		}
	},
	plugins: [require("@tailwindcss/typography")]
};
