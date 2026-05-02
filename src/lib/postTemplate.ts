import type { MockNewsItem } from "./mockNews";

/** Map ISO-style codes to flag emoji (2-letter). England uses GB for display. */
export function flagEmoji(countryCode: string): string {
  const cc =
    countryCode.toUpperCase() === "EN" ? "GB" : countryCode.toUpperCase();
  if (cc.length !== 2) return "⚽";
  const A = 0x1f1e6;
  const points = [...cc].map((ch) => A + (ch.charCodeAt(0) - 65));
  return String.fromCodePoint(...points);
}

export function buildKawnPostTitle(countryName: string, countryCode: string): string {
  return `${flagEmoji(countryCode)} ${countryName} National Team Update`;
}

export function buildKawnPostBody(
  countryName: string,
  item: MockNewsItem,
): string {
  const discussion = `Discussion:\nWhat do you think this means for ${countryName} fans?`;
  const source = `Source:\n${item.sourceName} — ${item.sourceUrl}`;
  return `${item.summary}\n\n${discussion}\n\n${source}`;
}
