import { build } from "astro";

// Keep this setting local to the Astro process, including prerendering.
process.env.CNM_TARGET = "contabo";
await build({});
