export const featuredTreatmentImages: Record<string, string[]> = {
  "ingrown-toenail": ["/treatments/ingrown-toenail/ingrown-toe-nail.jpg"],
  "corn-removal": ["/treatments/corn-removal/corn-removal-featured.jpg"],
  "overlapping-toe": ["/treatments/overlapping-toe/overlapping-toes.jpg"],
  "lumps-and-bumps": ["/treatments/lumps-and-bumps/lumps-and-bumps.png"],
  "toe-tuft": ["/treatments/toe-tuft/toe-tuft.png", "/treatments/toe-tuft/toe-tuft-before-and-after.jpg"],
  "bunion-surgery": ["/treatments/bunion-surgery/bunion-correction-cleaned.png"],
  "foot-narrowing": ["/treatments/foot-narrowing/foot-narrowing-cleaned.png"],
  "curved-toe-correction": ["/treatments/curved-toe-correction/clinodactyly-cleaned.png"],
  "toe-lengthening": ["/treatments/toe-lengthening/toe-lengthening-cleaned.png"],
  "toe-shortening": [
    "/treatments/toe-shortening/toe-shortening-cleaned.png",
    "/treatments/toe-shortening/big-toe-shortening-cleaned.png",
  ],
};

// Include the selected photos on both CMS-backed pages and local previews.
export function getTreatmentImages(id: string, images: string[] = []): string[] {
  return Array.from(new Set([...(featuredTreatmentImages[id] ?? []), ...images]));
}

// Only the newer selected photos are seeded into galleries.
export const treatmentImages: Record<string, string[]> = {
  ...featuredTreatmentImages,
  "joined-toes": ["/treatments/joined-toes/webbed-toe-syndactyly.jpg"],
};
