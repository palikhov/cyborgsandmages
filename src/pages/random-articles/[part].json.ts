import type { APIRoute } from "astro";
import { previewCatalog } from "../../utils/previewCatalog";

export const prerender = true;

export async function getStaticPaths() {
	return (await previewCatalog()).map((props, part) => ({
		params: { part: String(part) },
		props
	}));
}

export const GET: APIRoute = ({ props }) => Response.json(props);
