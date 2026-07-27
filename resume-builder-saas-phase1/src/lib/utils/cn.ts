type ClassDictionary = Record<string, boolean | null | undefined>;
type ClassValue = string | false | null | undefined | ClassDictionary;

export function cn(...values: ClassValue[]): string {
  return values
    .flatMap((value) => {
      if (typeof value === "string") {
        return value;
      }

      if (value && typeof value === "object") {
        return Object.entries(value)
          .filter(([, enabled]) => Boolean(enabled))
          .map(([className]) => className);
      }

      return [];
    })
    .filter(Boolean)
    .join(" ");
}
