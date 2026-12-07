// Keep desktop and mobile navigation in the same order, even without the CMS.
// Original treatment titles are preserved alongside the newer procedures.
export const treatmentNavigation = [
  { id: "corn-removal", title: "Corn Removal Surgery" },
  { id: "toe-shortening", title: "Toe Shortening Surgery" },
  { id: "joined-toes", title: "Surgery for joined toes (webbed)" },
  { id: "bunion-surgery", title: "Bunion Surgery" },
  { id: "tailors-bunion", title: "Tailor's Bunion" },
  { id: "foot-narrowing", title: "Foot Narrowing Surgery" },
  { id: "lumps-and-bumps", title: "Lumps & Bumps" },
  { id: "toe-deformities", title: "Toe Deformities" },
  { id: "curved-toe-correction", title: "Curved toe correction - clinodactyly deformity" },
  { id: "overlapping-toe", title: "Overriding or overlapping 5th (little) toes" },
  { id: "polydactyly", title: "Polydactyly correction" },
  { id: "toe-tuft", title: "Tufted big toe - toe plasty" },
  { id: "toe-lengthening", title: "Toe Lengthening" },
  { id: "ingrown-toenail", title: "Ingrown Toenail Removal" },
] as const;

// The reference site's dropdown order is separate from the homepage procedure order.
export const treatmentDropdownNavigation = [
  "curved-toe-correction",
  "polydactyly",
  "toe-tuft",
  "overlapping-toe",
  "toe-shortening",
  "bunion-surgery",
  "foot-narrowing",
  "corn-removal",
  "joined-toes",
  "toe-deformities",
  "lumps-and-bumps",
  "ingrown-toenail",
  "toe-lengthening",
  "tailors-bunion",
].map((id) => {
  const treatment = treatmentNavigation.find((item) => item.id === id);
  if (!treatment) throw new Error(`Missing dropdown treatment: ${id}`);
  return treatment;
});

const treatmentOrder = new Map<string, number>(
  treatmentNavigation.map((treatment, index) => [treatment.id, index]),
);

export function orderTreatments<T extends { id: string }>(treatments: readonly T[]): T[] {
  return [...treatments].sort((a, b) =>
    (treatmentOrder.get(a.id) ?? treatmentNavigation.length)
    - (treatmentOrder.get(b.id) ?? treatmentNavigation.length),
  );
}
