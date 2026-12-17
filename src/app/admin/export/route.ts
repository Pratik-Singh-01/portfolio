import { getSession } from "@/lib/auth/server";
import { getEditorState } from "@/lib/content/store";

/** Downloads all content (draft and live) as one JSON backup file. Admin only. */
export async function GET() {
  if (!(await getSession())) {
    return new Response("Not found", { status: 404, headers: { "X-Robots-Tag": "noindex" } });
  }
  const state = await getEditorState();
  const now = new Date();
  const backup = {
    format: "portfolio-backup",
    version: 1,
    exportedAt: now.toISOString(),
    draft: state.draft,
    published: state.published,
  };
  return new Response(JSON.stringify(backup, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="portfolio-backup-${now.toISOString().slice(0, 10)}.json"`,
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
