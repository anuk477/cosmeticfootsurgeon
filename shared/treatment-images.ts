import { referenceTreatments } from "./reference-site";

// Preserve the reference photographs and their exact gallery order.
export const treatmentImages: Record<string, string[]> = Object.fromEntries(
  referenceTreatments.map(treatment => [treatment.id, treatment.images]),
);

export const featuredTreatmentImages: Record<string, string[]> = Object.fromEntries(
  referenceTreatments.map(treatment => [treatment.id, treatment.images.slice(0, 1)]),
);

export function getTreatmentImages(id: string, images: string[] = []): string[] {
  return treatmentImages[id] ?? Array.from(new Set(images));
}

export function getTreatmentThumbnail(id: string, images: string[] = []): string | undefined {
  return getTreatmentImages(id, images)[0];
}

export const getTreatmentPageImages = getTreatmentImages;
