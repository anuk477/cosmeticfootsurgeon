import { ShieldCheck, Star, Activity } from "lucide-react";
import { useSiteSettings } from "@/hooks/use-settings";

const icons = [Activity, Star, ShieldCheck];

const defaults = [
  {
    title: "New Techniques",
    text: "We invest in the latest surgical advancements, including safer implants that allow for speedier recovery and quicker return to daily activities.",
  },
  {
    title: "Aesthetic Approach",
    text: "We understand the embarrassment foot conditions can cause. Our approach focuses on both functional correction and aesthetic beauty.",
  },
  {
    title: "Day Case Surgery",
    text: "Pioneering local anesthesia techniques allow complex surgeries to be performed safely as awake procedures, with 95% of patients choosing this option.",
  },
];

export function InfoSection() {
  const settings = useSiteSettings();

  const features = defaults.map((d, i) => ({
    title: settings[`home_feature${i + 1}_title`] || d.title,
    text: settings[`home_feature${i + 1}_text`] || d.text,
  }));

  return (
    <section className="py-24 bg-secondary/30">
      <div className="container px-4 md:px-6 mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          {features.map((feature, i) => {
            const Icon = icons[i];
            return (
              <div key={i} className="space-y-4">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-4">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-2xl font-serif text-primary" data-testid={`text-feature-title-${i}`}>{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed" data-testid={`text-feature-text-${i}`}>
                  {feature.text}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
