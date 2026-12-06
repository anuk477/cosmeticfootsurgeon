import { existingTreatments } from "./existing-treatments";
import { treatmentNavigation } from "./treatment-navigation";
import { treatmentImages } from "./treatment-images";

const additionalTreatments = [
  {
    id: "curved-toe-correction",
    shortDescription: "Assessment and treatment options for toes that curl or bend out of alignment.",
    content: `<h2>Curved Toe Correction</h2><p>A curved toe may bend at one or more joints, causing rubbing against footwear or pressure at the tip. The right treatment depends on which joints are affected and whether the toe is flexible or fixed.</p><h3>Assessment and treatment options</h3><p>Your consultation considers discomfort, skin irritation, footwear and toe movement. Shoes with more room and protective padding may help reduce pressure. Surgery may be considered when symptoms persist despite non-surgical care.</p><h3>What can surgery involve?</h3><p>Depending on the deformity, correction may involve releasing or adjusting tendons, removing a small amount of bone, or fusing a joint. Your surgeon will explain which approach is appropriate and how it may affect movement.</p><h3>Recovery and risks</h3><p>Aftercare depends on the operation. Discuss dressings, walking restrictions, footwear and follow-up before treatment. Possible complications include infection, stiffness, persistent discomfort and recurrence.</p><p><a href="https://roh.nhs.uk/services-information/foot-and-ankle/lesser-toe-surgery" target="_blank" rel="noopener noreferrer">Further information: Royal Orthopaedic Hospital — lesser toe surgery</a></p>`,
  },
  {
    id: "overlapping-toe",
    shortDescription: "Explore treatment for a toe that crosses over its neighbour.",
    content: `<h2>Overlapping Toes</h2><p>An overlapping toe sits over the toe beside it. It may be flexible or fixed in position, and can cause rubbing or difficulty finding comfortable shoes.</p><h3>Your consultation</h3><p>Assessment focuses on the position and flexibility of the toe, pressure on the skin and the effect on walking and footwear. Your clinician will discuss whether treatment is needed and what you hope to achieve.</p><h3>Treatment options</h3><p>Roomier shoes, toe protection or orthotics may help relieve pressure. Some flexible toes can benefit from clinician-guided strapping or splinting. Surgery may be considered when non-surgical measures do not adequately relieve symptoms; the operation is selected for the individual deformity.</p><h3>Planning recovery</h3><p>If surgery is recommended, ask about wound care, permitted walking, time away from work and returning to regular shoes. Your surgeon will explain the expected result, limitations and risks before you decide.</p><p><a href="https://www.healthnz.govt.nz/health-topics/conditions-treatments/feet-and-ankles/overlapping-toes" target="_blank" rel="noopener noreferrer">Further information: Health New Zealand — overlapping toes</a></p>`,
  },
  {
    id: "toe-tuft",
    shortDescription: "A consultation to discuss concerns about the shape or prominence of the toe tip.",
    content: `<h2>Toe Tuft</h2><p>If you are concerned about the shape or prominence of the tip of a toe, a consultation is the starting point for discussing your options. Bring details of any rubbing, discomfort, nail changes or difficulty with shoes.</p><h3>Understanding your concern</h3><p>Your clinician will clarify what you mean by toe tuft treatment, examine the toe and discuss the change you would like to achieve. The treatment plan depends on the cause of the concern and the findings at assessment.</p><h3>Discussing a procedure</h3><p>Ask which options are appropriate, whether surgery is necessary and what changes can realistically be expected. The exact technique, anaesthetic and suitability will be discussed after assessment.</p><h3>Planning ahead</h3><p>If a procedure is recommended, your consultation should cover its benefits, risks, alternatives and aftercare. Ask about dressings, walking, footwear and follow-up so you can plan around your individual treatment.</p>`,
  },
];

export const treatmentSeo: Record<string, { title: string; description: string }> = {
  "corn-removal": {
    "title": "Corn Removal Surgery | Cosmetic Foot Surgery",
    "description": "Permanent corn removal surgery at the Harley Street Foot & Ankle Centre. Expert treatment for painful corns."
  },
  "toe-shortening": {
    "title": "Toe Shortening Surgery | Cosmetic Foot Surgery",
    "description": "Expert toe shortening surgery at the Harley Street Foot & Ankle Centre. Correct overlong toes for better proportion and comfort."
  },
  "joined-toes": {
    "title": "Joined Toes Surgery | Webbed Toe Correction Harley Street",
    "description": "Expert joined toes (syndactyly) surgery at the Harley Street Foot & Ankle Centre."
  },
  "bunion-surgery": {
    "title": "Bunion Surgery | Cosmetic Foot Surgery Harley Street",
    "description": "Minimally invasive bunion correction at the Harley Street Foot & Ankle Centre. Fast recovery, expert care."
  },
  "tailors-bunion": {
    "title": "Tailor's Bunion Surgery | Bunionette Correction Harley Street",
    "description": "Expert Tailor's bunion (bunionette) correction at the Harley Street Foot & Ankle Centre, London."
  },
  "foot-narrowing": {
    "title": "Foot Narrowing Surgery (Cinderella Surgery) | Harley Street",
    "description": "Specialist foot narrowing (Cinderella surgery) at the Harley Street Foot & Ankle Centre. Achieve a slimmer foot profile."
  },
  "lumps-and-bumps": {
    "title": "Foot Lumps & Bumps Removal | Harley Street",
    "description": "Safe removal of foot lumps and bumps including ganglion cysts and bone spurs at the Harley Street Foot & Ankle Centre."
  },
  "toe-deformities": {
    "title": "Toe Deformity Correction | Hammertoe Surgery Harley Street",
    "description": "Expert correction of hammertoes, mallet toes, and other toe deformities at the Harley Street Foot & Ankle Centre."
  },
  "curved-toe-correction": {
    "title": "Curved Toe Correction London | Harley Street",
    "description": "Explore assessment, non-surgical options and possible surgery for curved toes at our London foot surgery centre."
  },
  "overlapping-toe": {
    "title": "Overlapping Toes Treatment London | Harley Street",
    "description": "Learn about assessment and treatment options for overlapping toes, from footwear advice to surgery where appropriate."
  },
  "toe-tuft": {
    "title": "Toe Tuft Consultation London | Harley Street",
    "description": "Discuss concerns about the shape or prominence of a toe tip and explore treatment options at our Harley Street clinic."
  },
  "toe-lengthening": {
    "title": "Toe Lengthening Surgery | Brachymetatarsia Treatment Harley Street",
    "description": "Expert toe lengthening surgery for brachymetatarsia at the Harley Street Foot & Ankle Centre."
  },
  "ingrown-toenail": {
    "title": "Ingrown Toenail Removal | Harley Street Foot Surgeon",
    "description": "Expert ingrown toenail removal at the Harley Street Foot & Ankle Centre. Fast, painless day-case procedure."
  }
};

// One content source serves local previews and initial CMS records.
// CMS records take precedence on the website once a backend is connected.
export const procedureTreatments = treatmentNavigation.map((entry, index) => {
  const content = [...existingTreatments, ...additionalTreatments].find((item) => item.id === entry.id);
  if (!content) throw new Error(`Missing procedure content: ${entry.id}`);
  return {
    ...content,
    ...entry,
    displayOrder: index + 1,
    metaTitle: treatmentSeo[entry.id].title,
    metaDescription: treatmentSeo[entry.id].description,
    images: treatmentImages[entry.id] ?? [],
  };
});

// Preserve existing procedures outside the navigation list.
export const seedTreatments = [
  ...procedureTreatments,
  ...existingTreatments.filter((item) => !procedureTreatments.some((entry) => entry.id === item.id)).map((item) => ({ ...item, metaTitle: treatmentSeo[item.id]?.title || item.metaTitle, metaDescription: treatmentSeo[item.id]?.description || item.metaDescription })),
];
