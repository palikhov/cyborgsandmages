import { getImage } from "astro:assets";
import placeholder from "~assets/branding/placeholder.webp";

// The same cover can appear in many tag lists, the sidebar and the random article catalog.
const covers = new Map<string, ReturnType<typeof getImage>>();
export function cardCover(src: ImageMetadata = placeholder) {
	const cached = covers.get(src.src);
	if (cached) return cached;
	const image = getImage({ src, height: 512, format: "webp", quality: "mid" });
	if (import.meta.env.PROD) covers.set(src.src, image);
	return image;
}
