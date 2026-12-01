import { useQuery } from "@tanstack/react-query";

export function useSiteSettings() {
  const { data: settings = {} } = useQuery<Record<string, string>>({
    queryKey: ["/api/settings"],
    staleTime: Infinity,
  });
  return settings;
}
