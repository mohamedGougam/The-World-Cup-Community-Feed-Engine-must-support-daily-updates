export interface MockNewsItem {
  id: string;
  headline: string;
  summary: string;
  sourceName: string;
  sourceUrl: string;
  category: string;
  /** ISO country codes this item is relevant to (subset of seeded teams). */
  countryCodes: string[];
  relevanceScore: number;
}

export const MOCK_NEWS: MockNewsItem[] = [
  {
    id: "mock-fr-squad",
    headline: "France squad update ahead of upcoming fixtures",
    summary:
      "The French national team coaching staff shared the latest squad outlook, with several key players returning to full training.",
    sourceName: "Kawn Mock Football Wire",
    sourceUrl: "https://example.com/news/france-squad-update",
    category: "Squad",
    countryCodes: ["FR"],
    relevanceScore: 94,
  },
  {
    id: "mock-br-training",
    headline: "Brazil sharpens finishing in national team training",
    summary:
      "Brazil held an intense session focused on attacking patterns and set-piece execution under the senior staff.",
    sourceName: "Kawn Mock Football Wire",
    sourceUrl: "https://example.com/news/brazil-training",
    category: "Training",
    countryCodes: ["BR"],
    relevanceScore: 91,
  },
  {
    id: "mock-eng-injury",
    headline: "England injury concern ahead of camp",
    summary:
      "Medical staff are monitoring a key England player after a minor knock sustained in club action.",
    sourceName: "Kawn Mock Football Wire",
    sourceUrl: "https://example.com/news/england-injury",
    category: "Injury",
    countryCodes: ["GB"],
    relevanceScore: 89,
  },
  {
    id: "mock-ar-prep",
    headline: "Argentina continues preparation block",
    summary:
      "Argentina’s national team emphasized tactical discipline and transition play in the latest preparation block.",
    sourceName: "Kawn Mock Football Wire",
    sourceUrl: "https://example.com/news/argentina-prep",
    category: "Preparation",
    countryCodes: ["AR"],
    relevanceScore: 92,
  },
  {
    id: "mock-ma-update",
    headline: "Morocco national team update",
    summary:
      "Morocco’s camp highlighted squad depth and competitive minutes as players arrive from European leagues.",
    sourceName: "Kawn Mock Football Wire",
    sourceUrl: "https://example.com/news/morocco-update",
    category: "General",
    countryCodes: ["MA"],
    relevanceScore: 87,
  },
  {
    id: "mock-de-friendly",
    headline: "Germany schedules friendly as tune-up",
    summary:
      "Germany will use a friendly window to test combinations and evaluate younger options in midfield.",
    sourceName: "Kawn Mock Football Wire",
    sourceUrl: "https://example.com/news/germany-friendly",
    category: "Match",
    countryCodes: ["DE"],
    relevanceScore: 88,
  },
  {
    id: "mock-es-manager",
    headline: "Spain manager outlines tactical priorities",
    summary:
      "Spain’s manager spoke about pressing triggers and build-up structure ahead of the next international window.",
    sourceName: "Kawn Mock Football Wire",
    sourceUrl: "https://example.com/news/spain-manager",
    category: "Manager",
    countryCodes: ["ES"],
    relevanceScore: 90,
  },
];

const ROTATING_TOPICS = [
  "National team camp notes",
  "Squad depth and minutes",
  "Set-piece focus in training",
  "Youth prospects earning looks",
  "Goalkeeping group competition",
] as const;

export function genericMockForCountry(
  countryName: string,
  countryCode: string,
  index: number,
): MockNewsItem {
  const topic = ROTATING_TOPICS[index % ROTATING_TOPICS.length];
  const slug = `${countryCode.toLowerCase()}-daily-${index}`;
  return {
    id: `generic-${slug}`,
    headline: `${countryName}: ${topic}`,
    summary: `${countryName} continues its national team cycle with steady progress across training and staff planning.`,
    sourceName: "Kawn Mock Regional Feed",
    sourceUrl: `https://example.com/news/${slug}`,
    category: "General",
    countryCodes: [countryCode],
    relevanceScore: 72 + (index % 7),
  };
}
