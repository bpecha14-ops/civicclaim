import common from "./sections/common";
import library from "./sections/library";
import scanner from "./sections/scanner";
import settlements from "./sections/settlements";
import ieepa from "./sections/ieepa";
import claim from "./sections/claim";
import assistant from "./sections/assistant";
import guide from "./sections/guide";
import civic from "./sections/civic";
import tools from "./sections/tools";
import site from "./sections/site";

/**
 * The English dictionary is the source of truth: every other locale file
 * is typed against it (`Dictionary`), so a missing key fails type-check.
 * It describes the free public service only — there are no pricing,
 * sales-FAQ, business-lane or waitlist sections any more.
 */
export const en = {
  common,
  library,
  scanner,
  settlements,
  ieepa,
  claim,
  assistant,
  guide,
  civic,
  tools,
  site,
};

export type Dictionary = typeof en;
