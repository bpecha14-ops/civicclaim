/**
 * The difference between the committed monitoring snapshot and the links
 * the data layer ships today. The snapshot is a historical record of what
 * was requested on one date; it is never edited to match a later change.
 * A link that was added, moved or verified again after the snapshot is
 * listed here instead, until the next scheduled check records it.
 */
import { DATA_SOURCES } from "./data-sources";
import { PROGRAMS } from "./programs-data";
import { programHref } from "./rights-packages";
import type { HealthSnapshot } from "./source-health";
import { WORLD_COUNTRIES } from "./world-registry";

export interface CurrentLink {
  title: string;
  url: string;
  programPath: string | null;
  /** the record's verification date, null for registry and open-data links */
  checkedAt: string | null;
}

/** Every link the data layer ships today, under the id the monitor gives it. */
export function currentLinks(): Map<string, CurrentLink> {
  const links = new Map<string, CurrentLink>();
  for (const p of PROGRAMS) {
    links.set(`program:${p.id}:source`, {
      title: `${p.name} — source page`,
      url: p.sourceUrl,
      programPath: programHref(p),
      checkedAt: p.verification.lastChecked,
    });
    links.set(`program:${p.id}:apply`, {
      title: `${p.name} — application page`,
      url: p.applyUrl,
      programPath: programHref(p),
      checkedAt: p.verification.lastChecked,
    });
  }
  for (const c of WORLD_COUNTRIES) {
    for (const s of c.sources ?? []) links.set(`registry:${c.code}:${s.id}`, { title: s.title, url: s.url, programPath: null, checkedAt: null });
  }
  for (const s of DATA_SOURCES) links.set(`catalog:${s.id}`, { title: s.name, url: s.url, programPath: null, checkedAt: null });
  return links;
}

/** new: added after the snapshot · url: the page moved · path: the record moved · rechecked: verified again since · removed: no longer shipped */
export type DriftReason = "new" | "url" | "path" | "rechecked" | "removed";

export interface LinkDrift {
  id: string;
  title: string;
  reasons: DriftReason[];
  /** the URL as the snapshot requested it */
  snapshotUrl: string | null;
  /** the URL the data layer ships today */
  currentUrl: string | null;
  snapshotCheckedAt: string | null;
  currentCheckedAt: string | null;
}

export const DRIFT_REASON_LABELS: Record<DriftReason, string> = {
  new: "added after the snapshot",
  url: "address changed since the snapshot",
  path: "record moved since the snapshot",
  rechecked: "verified again since the snapshot",
  removed: "no longer linked",
};

/** Every link whose snapshot entry no longer describes today's data layer. Empty means the snapshot still covers every link as shipped. */
export function snapshotDrift(snapshot: HealthSnapshot, links: Map<string, CurrentLink> = currentLinks()): LinkDrift[] {
  const byId = new Map(snapshot.entries.map((e) => [e.id, e]));
  const drift: LinkDrift[] = [];
  for (const [id, cur] of links) {
    const e = byId.get(id);
    if (!e) {
      drift.push({ id, title: cur.title, reasons: ["new"], snapshotUrl: null, currentUrl: cur.url, snapshotCheckedAt: null, currentCheckedAt: cur.checkedAt });
      continue;
    }
    const reasons: DriftReason[] = [];
    if (e.url !== cur.url) reasons.push("url");
    if ((e.programPath ?? null) !== cur.programPath) reasons.push("path");
    if ((e.checkedAt ?? null) !== cur.checkedAt) reasons.push("rechecked");
    if (reasons.length === 0) continue;
    drift.push({
      id,
      title: cur.title,
      reasons,
      snapshotUrl: e.url,
      currentUrl: cur.url,
      snapshotCheckedAt: e.checkedAt ?? null,
      currentCheckedAt: cur.checkedAt,
    });
  }
  for (const e of snapshot.entries) {
    if (links.has(e.id)) continue;
    drift.push({ id: e.id, title: e.title, reasons: ["removed"], snapshotUrl: e.url, currentUrl: null, snapshotCheckedAt: e.checkedAt ?? null, currentCheckedAt: null });
  }
  return drift;
}
