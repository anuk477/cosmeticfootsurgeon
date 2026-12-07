import { useQuery } from "@tanstack/react-query";
import { referenceSiteSettings } from "@shared/reference-site";

export function useSiteSettings() {
  const { data: settings = referenceSiteSettings } = useQuery<Record<string, string>>({
    queryKey: ["/api/settings"],
    staleTime: Infinity,
  });
  return settings;
}
