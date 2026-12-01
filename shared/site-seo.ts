export const pageSeo = {
  site: {
    title: "Foot Surgery in London | Cosmetic Foot Surgery",
    description: "Explore cosmetic foot surgery and foot surgery in London at the Harley Street Foot & Ankle Centre. Meet Mr Jason Hargrave and arrange a consultation.",
  },
  about: {
    title: "Our London Foot Surgery Team | Mr Jason Hargrave",
    description: "Meet Mr Jason Hargrave and the team providing cosmetic foot surgery in London. Read about their experience, anaesthetic care and patient support.",
    intro: "Meet the team at the Harley Street Foot & Ankle Centre, providing cosmetic and functional foot surgery in London.",
  },
  contact: {
    title: "Foot Surgery Consultation in London | Contact Our Clinic",
    description: "Arrange a consultation for cosmetic foot surgery in London. Contact the Harley Street Foot & Ankle Centre at 25 Harley Street or call 0207 870 1076.",
    intro: "Contact our Harley Street clinic to discuss cosmetic foot surgery in London, request an appointment or ask about your treatment options.",
  },
  videos: {
    title: "Foot Surgery Videos | Cosmetic Foot Surgery London",
    description: "Watch videos from our London foot surgery team covering cosmetic foot surgery, toe correction and bunion procedures. Explore treatments and consultation options.",
    intro: "Watch our London team discuss cosmetic foot surgery, procedures and patient experiences.",
  },
};

export const clinicFooterText = "Cosmetic and functional foot surgery in London at the Harley Street Foot & Ankle Centre, led by Consultant Podiatric Surgeon Mr Jason Hargrave.";

export function treatmentPageHeading(title: string): string {
  return /\bLondon\b/i.test(title) ? title : `${title} in London`;
}

export const londonConsultationContent = `<h2>Foot surgery consultations in London</h2>
<p>Our consultations take place at the Harley Street Foot &amp; Ankle Centre, 25 Harley Street, London, W1G 9QW. Your appointment is an opportunity to discuss your concerns, foot function, footwear difficulties and what you hope treatment will achieve.</p>
<p><a href="/about">Meet our foot surgery team</a>, explore <a href="/">cosmetic foot surgery in London</a> or <a href="/contact">contact the clinic to arrange a consultation</a>. Suitability, alternatives, costs and recovery are discussed individually before deciding on treatment.</p>`;
