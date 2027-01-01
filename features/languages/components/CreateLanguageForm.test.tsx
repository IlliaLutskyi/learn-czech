import { api } from "@/lib/axios";
import { Toaster } from "@/components/ui/toast";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  render,
  screen,
  waitFor,
  within,
  type RenderOptions,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactElement, ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { useLanguages } from "../hooks/use-languages";
import CreateLanguageForm from "./CreateLanguageForm";

function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });
}

function renderWithQueryClient(
  ui: ReactElement,
  options?: RenderOptions,
) {
  const queryClient = createTestQueryClient();

  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    );
  }

  return render(ui, { wrapper: Wrapper, ...options });
}

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

function getRequestPathname(input: RequestInfo | URL) {
  const url =
    typeof input === "string"
      ? input
      : input instanceof URL
        ? input.href
        : input.url;
  return new URL(url, "http://localhost").pathname;
}

function mockFetch(
  handler: (
    pathname: string,
    method: string,
    init?: RequestInit,
  ) => Response | Promise<Response>,
) {
  api.defaults.adapter = "fetch";
  api.defaults.baseURL = "http://localhost/api";

  const fetchMock = vi.fn(
    async (input: RequestInfo | URL, init?: RequestInit) =>
      handler(
        getRequestPathname(input),
        init?.method ??
          (input instanceof Request ? input.method : "GET"),
        init,
      ),
  );

  vi.stubGlobal("fetch", fetchMock);

  return fetchMock;
}

function LanguagesProbe() {
  const { data } = useLanguages();

  return <output>Languages: {data?.languages.length ?? 0}</output>;
}

async function chooseCzech(user: ReturnType<typeof userEvent.setup>) {
  const input = screen.getByRole("combobox", { name: "Language code" });
  await user.type(input, "czech");
  await user.click(
    await screen.findByRole("option", { name: "Czech (cs)" }),
  );
}

describe("CreateLanguageForm", () => {
  it("renders the language code field with its initial values", () => {
    renderWithQueryClient(<CreateLanguageForm />);

    expect(
      screen.getByRole("heading", { name: "Add language" }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Language code")).toHaveValue("");
    expect(screen.getByLabelText("Language code")).toHaveAttribute(
      "placeholder",
      "Select language",
    );
    expect(screen.getByRole("button", { name: "Submit" })).toBeInTheDocument();
  });

  it("lists ISO 639-1 languages sorted by their labels", async () => {
    const user = userEvent.setup();
    renderWithQueryClient(<CreateLanguageForm />);

    await user.click(screen.getByRole("combobox", { name: "Language code" }));

    const options = await screen.findAllByRole("option");
    expect(options).toHaveLength(183);
    expect(options[0]).toHaveTextContent("Abkhazian (ab)");
    expect(options.at(-1)).toHaveTextContent("Zulu (zu)");
    expect(
      screen.getByRole("option", { name: "Czech (cs)" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("option", { name: "English (en)" }),
    ).toBeInTheDocument();
  });

  it("filters languages by name and code and shows a no-results state", async () => {
    const user = userEvent.setup();
    renderWithQueryClient(<CreateLanguageForm />);

    const input = screen.getByRole("combobox", { name: "Language code" });

    await user.type(input, "czech");
    expect(
      await screen.findByRole("option", { name: "Czech (cs)" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("option", { name: "English (en)" }),
    ).not.toBeInTheDocument();

    await user.clear(input);
    await user.type(input, "cs");
    expect(
      await screen.findByRole("option", { name: "Czech (cs)" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("option", { name: "English (en)" }),
    ).not.toBeInTheDocument();

    await user.clear(input);
    await user.type(input, "zzzz");
    expect(
      await screen.findByText("No languages found."),
    ).toBeInTheDocument();
  });

  it("shows a required error and sends no request when submitted empty", async () => {
    const user = userEvent.setup();
    const fetchMock = mockFetch(() => jsonResponse({ message: "Created" }, 201));
    renderWithQueryClient(<CreateLanguageForm />);

    await user.click(screen.getByRole("button", { name: "Submit" }));

    expect(await screen.findByText("Select a language")).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "Language code" })).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects typed text that is not a listed language", async () => {
    const user = userEvent.setup();
    const fetchMock = mockFetch(() => jsonResponse({ message: "Created" }, 201));
    renderWithQueryClient(<CreateLanguageForm />);

    await user.type(
      screen.getByRole("combobox", { name: "Language code" }),
      "zzzz",
    );
    await user.keyboard("{Escape}");
    await user.click(screen.getByRole("button", { name: "Submit" }));

    expect(await screen.findByText("Select a language")).toBeInTheDocument();
    expect(
      screen.getByRole("combobox", { name: "Language code" }),
    ).toHaveAttribute("aria-invalid", "true");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("creates the selected language, shows a toast, resets, and refreshes languages", async () => {
    const user = userEvent.setup();
    let languageGets = 0;
    const fetchMock = mockFetch((pathname, method) => {
      if (pathname === "/api/languages" && method === "GET") {
        languageGets += 1;
        return jsonResponse({
          languages:
            languageGets === 1 ? [] : [{ id: "lang-cs", code: "cs" }],
        });
      }

      if (pathname === "/api/languages" && method === "POST") {
        return jsonResponse(
          { message: "Language was created successfully" },
          201,
        );
      }

      return jsonResponse({ message: "Not found" }, 404);
    });

    renderWithQueryClient(
      <>
        <CreateLanguageForm />
        <LanguagesProbe />
        <Toaster />
      </>,
    );

    expect(await screen.findByText("Languages: 0")).toBeInTheDocument();

    await chooseCzech(user);
    expect(screen.getByRole("combobox", { name: "Language code" })).toHaveValue(
      "Czech (cs)",
    );

    await user.click(screen.getByRole("button", { name: "Submit" }));

    expect(
      await screen.findByText("Language was created successfully"),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Add language" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "Language code" })).toHaveValue(
      "",
    );
    await waitFor(() =>
      expect(screen.getByText("Languages: 1")).toBeInTheDocument(),
    );

    const postCall = fetchMock.mock.calls.find(
      ([input]) => input instanceof Request && input.method === "POST",
    );
    expect(postCall).toBeDefined();
    expect(getRequestPathname(postCall![0])).toBe("/api/languages");
    const request = postCall![0] as Request;
    expect(JSON.parse(await request.clone().text())).toEqual({ code: "cs" });
  });

  it("disables the submit button and shows a spinner while creation is pending", async () => {
    const user = userEvent.setup();
    let resolvePost: (response: Response) => void = () => {};
    const postResponse = new Promise<Response>((resolve) => {
      resolvePost = resolve;
    });
    mockFetch((pathname, method) => {
      if (pathname === "/api/languages" && method === "POST") {
        return postResponse;
      }

      return jsonResponse({ message: "Not found" }, 404);
    });

    renderWithQueryClient(<CreateLanguageForm />);

    await chooseCzech(user);
    const submitButton = screen.getByRole("button", { name: "Submit" });
    await user.click(submitButton);

    await waitFor(() => expect(submitButton).toBeDisabled());
    expect(within(submitButton).getByRole("status")).toBeInTheDocument();
    expect(
      screen.getByRole("combobox", { name: "Language code" }),
    ).toHaveValue("Czech (cs)");

    resolvePost(
      jsonResponse({ message: "Language was created successfully" }, 201),
    );

    await waitFor(() => expect(submitButton).toBeEnabled());
    expect(
      within(submitButton).queryByRole("status"),
    ).not.toBeInTheDocument();
  });

  it("keeps the selection and shows the server error on a duplicate", async () => {
    const user = userEvent.setup();
    mockFetch((pathname, method) => {
      if (pathname === "/api/languages" && method === "POST") {
        return jsonResponse({ message: "Language already exists" }, 409);
      }

      return jsonResponse({ message: "Not found" }, 404);
    });

    renderWithQueryClient(
      <>
        <CreateLanguageForm />
        <Toaster />
      </>,
    );

    await chooseCzech(user);
    await user.click(screen.getByRole("button", { name: "Submit" }));

    expect(
      await screen.findByText("Language already exists"),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("combobox", { name: "Language code" }),
    ).toHaveValue("Czech (cs)");
    expect(screen.getByRole("button", { name: "Submit" })).toBeEnabled();
    expect(
      screen.queryByText("Language was created successfully"),
    ).not.toBeInTheDocument();
  });
});
