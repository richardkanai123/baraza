export interface Category {
  value: string;
  /** Tailwind classes giving each category a distinct, high-contrast badge. */
  badgeClass: string;
  /** Solid dot color used in selectable chips. */
  dotClass: string;
}

export const CATEGORIES: Category[] = [
  {
    value: "Blue Economy",
    badgeClass:
      "bg-blue-500/15 text-blue-700 dark:text-blue-300 border border-blue-500/30",
    dotClass: "bg-blue-500",
  },
  {
    value: "Coastal Innovation",
    badgeClass:
      "bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-500/30",
    dotClass: "bg-cyan-500",
  },
  {
    value: "Tourism",
    badgeClass:
      "bg-fuchsia-500/15 text-fuchsia-700 dark:text-fuchsia-300 border border-fuchsia-500/30",
    dotClass: "bg-fuchsia-500",
  },
  {
    value: "Logistics",
    badgeClass:
      "bg-orange-500/15 text-orange-700 dark:text-orange-300 border border-orange-500/30",
    dotClass: "bg-orange-500",
  },
  {
    value: "Climate",
    badgeClass:
      "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30",
    dotClass: "bg-emerald-500",
  },
  {
    value: "Local Business Tools",
    badgeClass:
      "bg-violet-500/15 text-violet-700 dark:text-violet-300 border border-violet-500/30",
    dotClass: "bg-violet-500",
  },
  {
    value: "Community",
    badgeClass:
      "bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30",
    dotClass: "bg-rose-500",
  },
];

const CATEGORY_MAP: Record<string, Category> = CATEGORIES.reduce(
  (acc, category) => {
    acc[category.value] = category;
    return acc;
  },
  {} as Record<string, Category>,
);

export function categoryBadgeClass(value: string): string {
  return (
    CATEGORY_MAP[value]?.badgeClass ??
    "bg-muted text-muted-foreground border border-border"
  );
}

export function categoryDotClass(value: string): string {
  return CATEGORY_MAP[value]?.dotClass ?? "bg-muted-foreground";
}
