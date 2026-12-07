import { referenceTreatments } from "./reference-site";

export const treatmentSeo: Record<string, { title: string; description: string }> = Object.fromEntries(
  referenceTreatments.map(treatment => [treatment.id, {
    title: treatment.metaTitle || treatment.title,
    description: treatment.metaDescription || treatment.shortDescription,
  }]),
);

// Shared public reference content for local previews and initial CMS records.
export const procedureTreatments = referenceTreatments;
export const seedTreatments = referenceTreatments.map(({ updatedAt: _updatedAt, ...treatment }) => treatment);
