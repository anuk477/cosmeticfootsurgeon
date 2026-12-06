import { QueryClient, QueryFunction } from "@tanstack/react-query";
import { isStaticPreview } from "./preview";
import publicPreview from "@/data/public-preview.json";
import { orderTreatments } from "@shared/treatment-navigation";

// Fast Refresh can retain query observers with indefinitely cached settings.
// Reload the preview when its saved content changes so the displayed copy updates.
if (import.meta.hot && isStaticPreview) {
  import.meta.hot.accept("@/data/public-preview.json", () => window.location.reload());
}

async function throwIfResNotOk(res: Response) {
  if (!res.ok) {
    const text = (await res.text()) || res.statusText;
    throw new Error(`${res.status}: ${text}`);
  }
}

export async function apiRequest(
  method: string,
  url: string,
  data?: unknown | undefined,
): Promise<Response> {
  const res = await fetch(url, {
    method,
    headers: data ? { "Content-Type": "application/json" } : {},
    body: data ? JSON.stringify(data) : undefined,
    credentials: "include",
  });

  await throwIfResNotOk(res);
  return res;
}

type UnauthorizedBehavior = "returnNull" | "throw";
export const getQueryFn: <T>(options: {
  on401: UnauthorizedBehavior;
}) => QueryFunction<T> =
  ({ on401: unauthorizedBehavior }) =>
  async ({ queryKey }) => {
    if (isStaticPreview) {
      const [, api, collection, id] = String(queryKey[0]).split("/");
      if (api !== "api" || !Object.hasOwn(publicPreview, collection)) {
        if (unauthorizedBehavior === "returnNull") return null;
        throw new Error("This feature needs the clinic backend and is unavailable in the preview.");
      }
      const data = collection === "treatments"
        ? orderTreatments(publicPreview.treatments)
        : publicPreview[collection as keyof typeof publicPreview];
      if (!id) return structuredClone(data);
      const item = Array.isArray(data) ? data.find((item) => String(item.id) === decodeURIComponent(id)) : undefined;
      if (!item) throw new Error("Page not found");
      return structuredClone(item);
    }
    const res = await fetch(queryKey.join("/") as string, {
      credentials: "include",
    });

    if (unauthorizedBehavior === "returnNull" && res.status === 401) {
      return null;
    }

    await throwIfResNotOk(res);
    const data = await res.json();
    return queryKey.length === 1 && queryKey[0] === "/api/treatments" && Array.isArray(data)
      ? orderTreatments(data)
      : data;
  };

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: getQueryFn({ on401: "throw" }),
      refetchInterval: false,
      refetchOnWindowFocus: false,
      staleTime: Infinity,
      retry: false,
    },
    mutations: {
      retry: false,
    },
  },
});
