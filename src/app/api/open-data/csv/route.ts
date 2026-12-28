import { NextRequest, NextResponse } from "next/server";
import { PROGRAMS } from "@/lib/programs-data";
import { DOMAIN_BY_CATEGORY, packageForProgram } from "@/lib/rights-packages";

/**
 * Public Directory Index — the open-data CSV: program names, country,
 * domain, category, agency, a short summary and the official links
 * (source + apply). Free for everyone under CC BY 4.0, no key required.
 * Nothing about the request is recorded.
 */

function csvEscape(value: string | number | null): string {
  const s = value === null ? "" : String(value);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

const HEADERS = [
  "package_id",
  "country",
  "domain",
  "program_id",
  "title",
  "category",
  "agency",
  "summary",
  "source_url",
  "apply_url",
];

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const country = searchParams.get("country");

  const rows = PROGRAMS.filter((p) => !country || p.country === country).map(
    (p) => {
      const pkg = packageForProgram(p);
      return [
        pkg?.package_id ?? "",
        p.country,
        DOMAIN_BY_CATEGORY[p.category],
        p.id,
        p.name,
        p.category,
        p.agency,
        p.summary,
        p.sourceUrl,
        p.applyUrl,
      ]
        .map(csvEscape)
        .join(",");
    },
  );

  const csv = [HEADERS.join(","), ...rows].join("\n");

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="civicclaim-directory-index.csv"',
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
    },
  });
}
