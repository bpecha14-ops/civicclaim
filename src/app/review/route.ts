import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { NextRequest } from "next/server";

/**
 * /review — the independent review worksheet, a standalone local page.
 *
 * The worksheet is the verified file next to this route, served as it is
 * with one change: its two links to the advice page point at this
 * deployment (`/check-advice`) instead of the production domain, so a
 * preview serves its own advice page. It has no form that submits, no
 * storage, no analytics and no automatic request of any kind; a visitor
 * shares the prepared reply only by copying it. It is not indexed.
 */

export const dynamic = "force-static";

const WORKSHEET = join(process.cwd(), "src/app/review/worksheet.html");
const LIVE_ADVICE = "https://civicclaim.tech/check-advice";
const LOCAL_ADVICE = "/check-advice";

export async function GET(_request: NextRequest) {
  const html = await readFile(WORKSHEET, "utf8");
  return new Response(html.replaceAll(LIVE_ADVICE, LOCAL_ADVICE), {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=0, must-revalidate",
      "X-Robots-Tag": "noindex",
    },
  });
}
