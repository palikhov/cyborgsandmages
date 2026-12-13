// Only JSON, redirects and the summary API run on demand. None needs /_image.
export function GET() {
	return new Response(null, { status: 404 });
}
