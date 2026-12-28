import type { NextRequest } from "next/server";
import { getMedia } from "@/lib/media";

/**
 * Serves an image uploaded from the admin area. The id is random and an upload
 * never changes, so browsers and the CDN may cache it for a year.
 */
export async function GET(_request: NextRequest, ctx: RouteContext<"/media/[id]">) {
  const { id } = await ctx.params;
  const media = await getMedia(id);
  if (!media) {
    return new Response("Not found", { status: 404, headers: { "Cache-Control": "public, max-age=60" } });
  }
  return new Response(new Uint8Array(media.bytes), {
    headers: {
      "Content-Type": media.contentType,
      "Content-Length": String(media.bytes.byteLength),
      "Cache-Control": "public, max-age=31536000, immutable",
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox",
      "Cross-Origin-Resource-Policy": "same-origin",
    },
  });
}
