import type { CountryGroup, GroupStatus, PriorityLevel } from "./types";
import { randomUUID } from "crypto";

function g(
  countryName: string,
  countryCode: string,
  opts?: Partial<{
    priorityLevel: PriorityLevel;
    status: GroupStatus;
    feedEnabled: boolean;
  }>,
): CountryGroup {
  const feedEnabled = opts?.feedEnabled ?? true;
  const priorityLevel = opts?.priorityLevel ?? "medium";
  const status = opts?.status ?? "qualified";
  return {
    id: randomUUID(),
    countryName,
    countryCode,
    groupName: `${countryName} National Team Fans`,
    kawnGroupId: `placeholder-${countryCode.toLowerCase()}-kawn-group`,
    feedEnabled,
    priorityLevel,
    status,
  };
}

/** Initial seed from product spec (enumerated regions). */
export function buildSeedGroups(): CountryGroup[] {
  return [
    ...[
      ["France", "FR", "high"],
      ["Germany", "DE", "high"],
      ["England", "GB", "high"],
      ["Spain", "ES", "high"],
      ["Italy", "IT", "high"],
      ["Portugal", "PT", "high"],
      ["Netherlands", "NL", "high"],
      ["Belgium", "BE", "high"],
      ["Croatia", "HR", "medium"],
      ["Denmark", "DK", "medium"],
      ["Switzerland", "CH", "medium"],
      ["Poland", "PL", "medium"],
      ["Serbia", "RS", "medium"],
      ["Ukraine", "UA", "medium"],
      ["Sweden", "SE", "medium"],
      ["Turkey", "TR", "medium"],
    ].map(([n, c, p]) =>
      g(n as string, c as string, { priorityLevel: p as PriorityLevel }),
    ),
    ...[
      ["Brazil", "BR", "high"],
      ["Argentina", "AR", "high"],
      ["Uruguay", "UY", "medium"],
      ["Colombia", "CO", "medium"],
      ["Chile", "CL", "medium"],
      ["Peru", "PE", "medium"],
      ["Ecuador", "EC", "medium"],
    ].map(([n, c, p]) =>
      g(n as string, c as string, { priorityLevel: p as PriorityLevel }),
    ),
    ...[
      ["Morocco", "MA", "medium"],
      ["Senegal", "SN", "medium"],
      ["Nigeria", "NG", "medium"],
      ["Egypt", "EG", "medium"],
      ["Algeria", "DZ", "medium"],
      ["Ghana", "GH", "medium"],
      ["Ivory Coast", "CI", "medium"],
      ["Cameroon", "CM", "medium"],
    ].map(([n, c, p]) =>
      g(n as string, c as string, { priorityLevel: p as PriorityLevel }),
    ),
    ...[
      ["Japan", "JP", "high"],
      ["South Korea", "KR", "high"],
      ["Iran", "IR", "medium"],
      ["Saudi Arabia", "SA", "medium"],
      ["Australia", "AU", "medium"],
      ["Qatar", "QA", "medium"],
    ].map(([n, c, p]) =>
      g(n as string, c as string, { priorityLevel: p as PriorityLevel }),
    ),
    ...[
      ["United States", "US", "high"],
      ["Mexico", "MX", "high"],
      ["Canada", "CA", "medium"],
      ["Costa Rica", "CR", "medium"],
      ["Panama", "PA", "medium"],
      ["Jamaica", "JM", "medium"],
    ].map(([n, c, p]) =>
      g(n as string, c as string, { priorityLevel: p as PriorityLevel }),
    ),
    ...[["New Zealand", "NZ", "low"]].map(([n, c, p]) =>
      g(n as string, c as string, { priorityLevel: p as PriorityLevel }),
    ),
    // Expansion toward a 48-team field — adjust when FIFA confirms entrants.
    ...[
      ["Austria", "AT", "medium"],
      ["Czech Republic", "CZ", "medium"],
      ["Romania", "RO", "medium"],
      ["Norway", "NO", "medium"],
    ].map(([n, c, p]) =>
      g(n as string, c as string, {
        priorityLevel: p as PriorityLevel,
        status: "standby",
      }),
    ),
  ];
}
