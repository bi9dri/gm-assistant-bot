export function collectFlagValueSuggestions(
  gameFlags: ReadonlyArray<{ key: string; values: ReadonlyArray<string> }>,
  flagKey: string,
): string[] {
  const seen = new Set<string>();
  const suggestions: string[] = [];
  const add = (candidate: string) => {
    const trimmed = candidate.trim();
    if (trimmed !== "" && !seen.has(trimmed)) {
      seen.add(trimmed);
      suggestions.push(trimmed);
    }
  };

  for (const flag of gameFlags) {
    if (flag.key !== flagKey) continue;
    for (const value of flag.values) {
      add(value);
    }
  }

  if (seen.has("true") || seen.has("false")) {
    add("true");
    add("false");
  }

  return suggestions;
}
