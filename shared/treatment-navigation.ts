// Keep desktop and mobile navigation in the same order, even without the CMS.
// Existing CMS IDs are preserved so published treatment links keep working.
export const treatmentNavigation = [
  { id: "corn-removal", title: "Corn Surgery" },
  { id: "toe-shortening", title: "Toe Shortening" },
  { id: "joined-toes", title: "Syndactyly – Joined Toes" },
  { id: "bunion-surgery", title: "Bunion Surgery" },
  { id: "tailors-bunion", title: "Tailor’s Bunion" },
  { id: "foot-narrowing", title: "Foot Narrowing" },
  { id: "lumps-and-bumps", title: "Lumps & Bumps" },
  { id: "toe-deformities", title: "Toe Deformity" },
  { id: "curved-toe-correction", title: "Curved Toe Correction" },
  { id: "overlapping-toe", title: "Overlapping Toes" },
  { id: "polydactyly", title: "Polydactyly" },
  { id: "toe-tuft", title: "Toe Tuft" },
  { id: "toe-lengthening", title: "Toe Lengthening" },
  { id: "ingrown-toenail", title: "Ingrown Toenails" },
] as const;
