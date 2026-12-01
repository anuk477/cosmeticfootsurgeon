import { ConsentGate } from "@/components/CookieConsent";
import { pageSeo } from "@shared/site-seo";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { MapPin, Phone, Mail } from "lucide-react";
import { motion } from "framer-motion";
import { useState, useRef } from "react";
import { useToast } from "@/hooks/use-toast";
import { useSiteSettings } from "@/hooks/use-settings";
import { usePageMeta } from "@/hooks/use-page-meta";
import { trackEvent } from "@/lib/analytics";
import { Link } from "wouter";

export default function Contact() {
  const { toast } = useToast();
  const settings = useSiteSettings();
  usePageMeta(
    settings.seo_contact_title || pageSeo.contact.title,
    settings.seo_contact_description || pageSeo.contact.description,
  );

  const siteName = settings.site_name || "Cosmetic Foot Surgery";
  const tagline = settings.site_tagline || "The Harley Street Foot & Ankle Centre";
  const address = settings.contact_address || "25 Harley Street, London, W1G 9QW";
  const phone = settings.contact_phone || "0207 870 1076";
  const email = settings.contact_email || "jackie@foot-surgery.co.uk";
  const hours = settings.contact_hours || "Mon–Fri, 9am – 5pm";
  const intro =
    settings.contact_intro ||
    pageSeo.contact.intro;
  const getInTouch =
    settings.contact_getintouch ||
    "Our specialist centre is located on the world-famous Harley Street. Contact us today to start your journey to confident feet.";
  const pageTitle = settings.contact_title || "Contact Us";
  const getInTouchTitle = settings.contact_getintouch_title || "Get in Touch";
  const visitTitle = settings.contact_visit_title || "Visit Us";
  const callTitle = settings.contact_call_title || "Call Us";
  const emailTitle = settings.contact_email_title || "Email Us";
  const formTitle = settings.contact_form_title || "Free Consultation Enquiry";
  const nameLabel = settings.contact_form_name_label || "Full Name *";
  const namePlaceholder = settings.contact_form_name_placeholder || "Enter your full name";
  const phoneLabel = settings.contact_form_phone_label || "Phone Number *";
  const phonePlaceholder = settings.contact_form_phone_placeholder || "07700 900000";
  const emailLabel = settings.contact_form_email_label || "Email Address *";
  const emailPlaceholder = settings.contact_form_email_placeholder || "you@example.com";
  const messageLabel = settings.contact_form_message_label || "How can we help? *";
  const messagePlaceholder = settings.contact_form_message_placeholder || "Please tell us a bit about your condition...";
  const formButton = settings.contact_form_button || "Send Enquiry";
  const successTitle = settings.contact_success_title || "Enquiry Sent";
  const successMessage = settings.contact_success_message || "Thank you for your enquiry. We will be in touch shortly.";
  const mapTitle = settings.contact_map_title || "Find Us";
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [photoConsent, setPhotoConsent] = useState(false);
  const [inPersonPreference, setInPersonPreference] = useState(false);
  const [photos, setPhotos] = useState<File[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    message: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.id]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (import.meta.env.VITE_STATIC_PREVIEW === "true") return;
    if (!photoConsent && !inPersonPreference) { toast({ title: "Please select an option", description: "Choose whether to send photos or request an in-person consultation.", variant: "destructive" }); return; }
    if (photos.length && !photoConsent) { toast({ title: "Photo consent required", description: "Select the photo consent option or remove the attached photos.", variant: "destructive" }); return; }
    if (photos.length > 3 || photos.some((f) => f.size > 5 * 1024 * 1024 || !["image/jpeg", "image/png", "image/webp"].includes(f.type))) { toast({ title: "Check your photos", description: "Attach up to 3 JPG, PNG or WebP images, up to 5 MB each.", variant: "destructive" }); return; }
    setIsSubmitting(true);

    try {
      const photoData = await Promise.all(photos.map((file) => new Promise<string>((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(String(reader.result)); reader.onerror = () => reject(new Error("Could not read a photo.")); reader.readAsDataURL(file); })));
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, photoConsent, inPersonPreference, photoData }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to submit enquiry");
      }

      trackEvent("enquiry_submit_success", { placement: "contact_page" });
      toast({
        title: successTitle,
        description: successMessage,
      });
      setFormData({ name: "", phone: "", email: "", message: "" });
      setPhotos([]); setPhotoConsent(false); setInPersonPreference(false); if (fileRef.current) fileRef.current.value = "";
    } catch (error: any) {
      toast({
        title: "Something went wrong",
        description: error.message || "Please try again later.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background font-sans">
      <Navbar />
      <main>
        <section className="bg-secondary/30 py-8 md:py-10">
          <div className="container mx-auto px-4 md:px-6 text-center">
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-3xl md:text-4xl font-serif leading-tight text-primary text-balance mb-3"
              data-testid="text-contact-title"
            >
              {pageTitle}
            </motion.h1>
            <p className="text-base md:text-lg leading-relaxed text-muted-foreground text-balance max-w-3xl mx-auto" data-testid="text-contact-intro">
              {intro}
            </p>
          </div>
        </section>

        <section className="py-20">
          <div className="container mx-auto px-4 md:px-6">
            <div className="grid lg:grid-cols-2 gap-12 max-w-6xl mx-auto">
              <div className="space-y-8">
                <div>
                  <h2 className="text-3xl font-serif text-primary mb-6">{getInTouchTitle}</h2>
                  <p className="text-muted-foreground mb-8" data-testid="text-contact-getintouch">
                    {getInTouch}
                  </p>
                </div>

                <div className="grid gap-6">
                  <Card>
                    <CardContent className="p-6 flex items-start gap-4">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
                        <MapPin className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg mb-1" data-testid="text-address-title">{visitTitle}</h3>
                        <p className="text-muted-foreground" data-testid="text-address">
                          {siteName}<br />
                          {tagline}<br />
                          {address}
                        </p>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="p-6 flex items-start gap-4">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
                        <Phone className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg mb-1" data-testid="text-phone-title">{callTitle}</h3>
                        <a
                          href={`tel:${phone.replace(/\s+/g, "")}`}
                          onClick={() => trackEvent("contact_click", { channel: "phone", placement: "contact_page" })}
                          className="text-muted-foreground mb-2 block hover:text-primary"
                          data-testid="text-phone"
                        >
                          {phone}
                        </a>
                        <p className="text-xs text-muted-foreground" data-testid="text-hours">{hours}</p>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="p-6 flex items-start gap-4">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
                        <Mail className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg mb-1" data-testid="text-email-title">{emailTitle}</h3>
                        <a
                          href={`mailto:${email}`}
                          onClick={() => trackEvent("contact_click", { channel: "email", placement: "contact_page" })}
                          className="text-muted-foreground hover:text-primary"
                          data-testid="text-email"
                        >
                          {email}
                        </a>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>

              <div className="bg-white p-8 rounded-2xl shadow-sm border border-border">
                <h2 className="text-2xl font-serif text-primary mb-6" data-testid="text-form-title">{formTitle}</h2>
                {import.meta.env.VITE_STATIC_PREVIEW === "true" && (
                  <div className="mb-6 rounded-lg border border-primary/15 bg-accent/50 p-4 text-sm leading-relaxed text-muted-foreground" id="preview-form-notice">
                    <p>Preview only: this form shows the website design and cannot send enquiries or upload photos. Please do not enter personal details here. Contact the clinic by <a className="text-primary underline" href={`tel:${phone.replace(/\s+/g, "")}`}>phone</a> or <a className="text-primary underline" href={`mailto:${email}`}>email</a>.</p>
                  </div>
                )}
                <form onSubmit={handleSubmit} aria-describedby={import.meta.env.VITE_STATIC_PREVIEW === "true" ? "preview-form-notice" : undefined}>
                  <fieldset disabled={import.meta.env.VITE_STATIC_PREVIEW === "true"} className="min-w-0 space-y-6 [&_input:disabled]:opacity-100 [&_textarea:disabled]:opacity-100">
                  <div className="grid gap-2">
                    <Label htmlFor="name">{nameLabel}</Label>
                    <Input id="name" placeholder={namePlaceholder} required value={formData.name} onChange={handleChange} data-testid="input-name" />
                  </div>
                  
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="phone">{phoneLabel}</Label>
                      <Input id="phone" type="tel" placeholder={phonePlaceholder} required value={formData.phone} onChange={handleChange} data-testid="input-phone" />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="email">{emailLabel}</Label>
                      <Input id="email" type="email" placeholder={emailPlaceholder} required value={formData.email} onChange={handleChange} data-testid="input-email" />
                    </div>
                  </div>

                  <fieldset aria-labelledby="photos-heading" className="space-y-1.5 rounded-xl border border-border bg-secondary/20 px-4 py-3">
                    <p id="photos-heading" className="font-semibold text-primary">Photos of your feet</p>
                    <div className="grid gap-1.5">
                      <Label htmlFor="photos">Attach photos (optional)</Label>
                      <div className="flex flex-wrap items-center gap-3">
                        <Button type="button" variant="outline" className="min-h-11 border-primary/30 bg-white px-4 text-primary hover:bg-primary/5" onClick={() => fileRef.current?.click()}>Add photos</Button>
                        <span className="text-sm text-muted-foreground" aria-live="polite">{photos.length ? `${photos.length} photo${photos.length === 1 ? "" : "s"} selected` : "No photos selected"}</span>
                      </div>
                      <Input ref={fileRef} id="photos" type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(event) => setPhotos(Array.from(event.target.files ?? []))} aria-describedby="photo-help" className="sr-only" tabIndex={-1} />
                    </div>
                    <label className="flex items-start gap-2.5 py-1 text-sm leading-snug"><input className="mt-0.5 h-4 w-4 shrink-0 accent-primary" type="radio" name="examinationPreference" checked={photoConsent} onChange={() => { setPhotoConsent(true); setInPersonPreference(false); }} /> <span>I explicitly consent to the practice using the photos I send to assess my enquiry. I can withdraw this consent by contacting the practice.</span></label>
                    <label className="flex items-start gap-2.5 py-1 text-sm leading-snug"><input className="mt-0.5 h-4 w-4 shrink-0 accent-primary" type="radio" name="examinationPreference" checked={inPersonPreference} onChange={() => { setInPersonPreference(true); setPhotoConsent(false); }} /> <span>I would prefer a free 20-minute consultation so my feet can be examined in person.</span></label>
                    <p id="photo-help" className="text-xs leading-relaxed text-muted-foreground">Photos are optional. If you send them, attach up to 3 clear JPG, PNG or WebP images, up to 5 MB each. Please select at least one of the options above.</p>
                  </fieldset>

                  <div className="grid gap-2">
                    <Label htmlFor="message">{messageLabel}</Label>
                    <Textarea 
                      id="message" 
                      placeholder={messagePlaceholder} 
                      className="min-h-[120px]"
                      required
                      value={formData.message}
                      onChange={handleChange}
                      data-testid="input-message"
                    />
                  </div>



                  <p className="text-sm leading-relaxed text-muted-foreground">
                    Read our <Link href="/privacy-policy" className="text-primary underline underline-offset-4">Privacy Policy</Link> for how we handle your enquiry, health information and optional photos, and our <Link href="/terms-of-service" className="text-primary underline underline-offset-4">Terms of Service</Link> for using this website. Sending an enquiry does not book treatment or sign you up for marketing.
                  </p>

                  <Button 
                    type="submit" 
                    className="w-full bg-primary text-white hover:bg-primary/90 h-12 text-lg font-serif"
                    disabled={isSubmitting || import.meta.env.VITE_STATIC_PREVIEW === "true"}
                    data-testid="button-submit"
                  >
                    {isSubmitting ? "Sending..." : formButton}
                  </Button>
                  </fieldset>
                </form>
              </div>
            </div>

            <div className="max-w-6xl mx-auto mt-16">
              <h2 className="text-3xl font-serif text-primary mb-6 text-center" data-testid="text-map-title">{mapTitle}</h2>
              <div className="rounded-2xl overflow-hidden shadow-sm border border-border">
                <ConsentGate label="Google Maps">
<iframe
                  title={`Map showing ${address}`}
                  src={`https://www.google.com/maps?q=${encodeURIComponent(address)}&output=embed`}
                  width="100%"
                  height="420"
                  style={{ border: 0 }}
                  loading="lazy"
                  allowFullScreen
                  referrerPolicy="no-referrer-when-downgrade"
                  data-testid="map-location"
                />
</ConsentGate>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
