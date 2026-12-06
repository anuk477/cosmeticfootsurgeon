import { originalTreatmentImages } from "./original-treatment-images";

export const featuredTreatmentImages: Record<string, string[]> = {
  "ingrown-toenail": [
    "/treatments/ingrown-toenail/ingrown-toenail-1.jpg"
  ],
  "corn-removal": [
    "/treatments/corn-removal/corn-removal-1.jpg"
  ],
  "overlapping-toe": [
    "/treatments/overlapping-toe/overlapping-toes.jpg"
  ],
  "lumps-and-bumps": [
    "/treatments/lumps-and-bumps/lumps-and-bumps-1.jpg"
  ],
  "toe-tuft": [
    "/treatments/toe-tuft/toe-tuft.png",
    "/treatments/toe-tuft/toe-tuft-before-and-after.jpg"
  ],
  "bunion-surgery": [
    "/treatments/bunion-surgery/bunion-surgery-1.jpg"
  ],
  "foot-narrowing": [
    "/treatments/foot-narrowing/foot-narrowing-1.jpg"
  ],
  "curved-toe-correction": [
    "/treatments/curved-toe-correction/clinodactyly-cleaned.png"
  ],
  "toe-lengthening": [
    "/treatments/toe-lengthening/toe-lengthening-1.jpg"
  ],
  "toe-shortening": [
    "/treatments/toe-shortening/toe-shortening-1.jpg"
  ],
  "joined-toes": [
    "/treatments/joined-toes/joined-toes-1.jpg"
  ],
  "tailors-bunion": [
    "/treatments/tailors-bunion/tailors-bunion-1.jpg"
  ],
  "toe-deformities": [
    "/treatments/toe-deformities/toe-deformities-1.jpg"
  ]
};

// Selected treatment photos, shared by the CMS, local site and static preview.
export const treatmentImages: Record<string, string[]> = {
  "ingrown-toenail": [
    "/treatments/ingrown-toenail/ingrown-toe-nail.jpg",
    "/treatments/toe-tuft/gallery-54-cleaned.png"
  ],
  "corn-removal": [
    "/treatments/corn-removal/corn-removal-featured.jpg",
    "/treatments/corn-removal/gallery-01-cleaned.png",
    "/treatments/toe-deformities/gallery-04-cleaned.png",
    "/treatments/corn-removal/gallery-37-cleaned.png",
    "/treatments/toe-shortening/gallery-48-cleaned.png"
  ],
  "overlapping-toe": [
    "/treatments/overlapping-toe/overlapping-toes.jpg",
    "/treatments/overlapping-toe/gallery-14-cleaned.png",
    "/treatments/bunion-surgery/gallery-41-cleaned.png"
  ],
  "lumps-and-bumps": [
    "/treatments/lumps-and-bumps/lumps-and-bumps.png"
  ],
  "toe-tuft": [
    "/treatments/toe-tuft/toe-tuft.png",
    "/treatments/toe-tuft/toe-tuft-before-and-after.jpg",
    "/treatments/toe-tuft/gallery-54-cleaned.png"
  ],
  "bunion-surgery": [
    "/treatments/bunion-surgery/bunion-correction-cleaned.png",
    "/treatments/toe-deformities/gallery-04-cleaned.png",
    "/treatments/toe-shortening/gallery-08-cleaned.png",
    "/treatments/bunion-surgery/gallery-20-cleaned.png",
    "/treatments/bunion-surgery/gallery-22-cleaned.png",
    "/treatments/bunion-surgery/gallery-29-cleaned.png",
    "/treatments/bunion-surgery/gallery-41-cleaned.png",
    "/treatments/foot-narrowing/gallery-49-cleaned.png"
  ],
  "foot-narrowing": [
    "/treatments/foot-narrowing/foot-narrowing-cleaned.png",
    "/treatments/toe-shortening/big-toe-shortening-cleaned.png",
    "/treatments/toe-shortening/gallery-17-cleaned.png",
    "/treatments/foot-narrowing/gallery-19-cleaned.png",
    "/treatments/tailors-bunion/gallery-38-cleaned.png",
    "/treatments/foot-narrowing/gallery-49-cleaned.png"
  ],
  "curved-toe-correction": [
    "/treatments/curved-toe-correction/clinodactyly-cleaned.png",
    "/treatments/curved-toe-correction/gallery-28-cleaned.png",
    "/treatments/foot-narrowing/foot-narrowing-cleaned.png",
    "/treatments/curved-toe-correction/gallery-45-cleaned.png"
  ],
  "toe-lengthening": [
    "/treatments/toe-lengthening/toe-lengthening-cleaned.png",
    "/treatments/toe-lengthening/gallery-10-cleaned.png",
    "/treatments/toe-lengthening/gallery-30-cleaned.png"
  ],
  "toe-shortening": [
    "/treatments/toe-shortening/toe-shortening-cleaned.png",
    "/treatments/toe-shortening/big-toe-shortening-cleaned.png",
    "/treatments/toe-shortening/gallery-05-cleaned.png",
    "/treatments/toe-shortening/gallery-06-cleaned.png",
    "/treatments/toe-shortening/gallery-08-cleaned.png",
    "/treatments/toe-shortening/gallery-12-cleaned.png",
    "/treatments/toe-shortening/gallery-13-cleaned.png",
    "/treatments/toe-shortening/gallery-17-cleaned.png",
    "/treatments/toe-shortening/gallery-18-cleaned.png",
    "/treatments/toe-shortening/gallery-25-cleaned.png",
    "/treatments/bunion-surgery/gallery-29-cleaned.png",
    "/treatments/toe-shortening/gallery-39-cleaned.png",
    "/treatments/toe-shortening/gallery-48-cleaned.png",
    "/treatments/foot-narrowing/gallery-49-cleaned.png"
  ],
  "joined-toes": [
    "/treatments/joined-toes/webbed-toe-syndactyly.jpg",
    "/treatments/joined-toes/gallery-11-cleaned.png",
    "/treatments/joined-toes/gallery-33-cleaned.png",
    "/treatments/joined-toes/gallery-47-cleaned.png"
  ],
  "toe-deformities": [
    "/treatments/toe-deformities/gallery-04-cleaned.png",
    "/treatments/overlapping-toe/gallery-14-cleaned.png",
    "/treatments/bunion-surgery/gallery-41-cleaned.png"
  ],
  "tailors-bunion": [
    "/treatments/tailors-bunion/gallery-23-cleaned.png",
    "/treatments/tailors-bunion/gallery-38-cleaned.png",
    "/treatments/tailors-bunion/gallery-55-cleaned.png"
  ]
};

export function getTreatmentImages(id: string, images: string[] = []): string[] {
  return Array.from(new Set([...(treatmentImages[id] ?? []), ...images]));
}

export function getTreatmentThumbnail(id: string, images: string[] = []): string | undefined {
  return featuredTreatmentImages[id]?.[0] ?? getTreatmentImages(id, images)[0];
}

// Restore the original procedure galleries without changing homepage cards or
// the content of newer procedures absent from the original website.
export function getTreatmentPageImages(id: string, images: string[] = []): string[] {
  return originalTreatmentImages[id] ?? getTreatmentImages(id, images);
}
