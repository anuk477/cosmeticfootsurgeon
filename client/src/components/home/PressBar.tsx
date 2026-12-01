import { useSiteSettings } from "@/hooks/use-settings";

export function PressBar() {
  const settings = useSiteSettings();

  const title = settings.home_press_title || "As Seen In";
  const names = (settings.home_press_names ?? "The Sun\nDaily Mail\nThe Telegraph\nBella")
    .split("\n")
    .map((n) => n.trim())
    .filter((n) => n !== "");

  if (names.length === 0) return null;

  return (
    <section className="bg-secondary/50 border-y border-border py-8">
      <div className="container px-4 md:px-6 mx-auto">
        <p
          className="text-center text-xs uppercase tracking-[0.25em] text-muted-foreground mb-5"
          data-testid="text-press-title"
        >
          {title}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4 md:gap-x-16">
          {names.map((name, i) => (
            <span
              key={i}
              className="font-serif text-xl md:text-2xl text-primary/60 whitespace-nowrap select-none"
              data-testid={`text-press-name-${i}`}
            >
              {name}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
