/** Which case studies this visitor has opened (localStorage), for the Grand Line map's Log Pose. */
const KEY = "islands-visited";

export function visitedIslands(): string[] {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(v) ? v.filter((s): s is string => typeof s === "string") : [];
  } catch {
    return [];
  }
}

export function markIslandVisited(slug: string) {
  try {
    const v = visitedIslands();
    if (!v.includes(slug)) localStorage.setItem(KEY, JSON.stringify([...v, slug]));
  } catch {}
}
