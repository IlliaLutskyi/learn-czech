import { api } from "@/lib/axios";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, type RenderOptions } from "@testing-library/react";
import type { ReactElement, ReactNode } from "react";
import { vi } from "vitest";

function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });
}

export function renderWithQueryClient(
  ui: ReactElement,
  options?: RenderOptions,
) {
  const queryClient = createTestQueryClient();

  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );
  }

  return render(ui, { wrapper: Wrapper, ...options });
}

export const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });

export function getRequestPathname(input: RequestInfo | URL) {
  const url =
    typeof input === "string"
      ? input
      : input instanceof URL
        ? input.href
        : input.url;
  return new URL(url, "http://localhost").pathname;
}

export function mockFetch(
  handler: (pathname: string) => Response | Promise<Response>,
) {
  // jsdom uses Axios's XHR adapter by default. Route hooks through the fetch
  // adapter so the existing fetch mocks intercept their requests.
  api.defaults.adapter = "fetch";
  api.defaults.baseURL = "http://localhost/api";

  const fetchMock = vi.fn(async (input: RequestInfo | URL) =>
    handler(getRequestPathname(input)),
  );

  vi.stubGlobal("fetch", fetchMock);

  return fetchMock;
}

export function mockFetchJson(routes: Record<string, unknown>) {
  return mockFetch((pathname) =>
    pathname in routes
      ? jsonResponse(routes[pathname])
      : jsonResponse({ message: "Not found" }, 404),
  );
}
