import {
  act,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import CreateWordForm from "./CreateWordForm";
import { mockFetchJson, renderWithQueryClient } from "../test-utils";

const languages = [
  { id: "lang-en", code: "en" },
  { id: "lang-cs", code: "cs" },
];

function renderForm(languageData: unknown = languages) {
  mockFetchJson({
    "/api/categories": [],
    "/api/languages": languageData,
    "/api/words": [],
  });

  return renderWithQueryClient(<CreateWordForm />);
}

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

function imageFile(name = "house.png", type = "image/png") {
  return new File(["image-bytes"], name, { type });
}

function translationRow(index: number) {
  return screen.getByRole("group", { name: `Translation ${index + 1}` });
}

async function openAddMeaning(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole("button", { name: "Add meaning" }));
  return screen.findByRole("dialog");
}

async function waitForLanguagesReady() {
  const languageSelect = within(translationRow(0)).getByLabelText("Language");
  await waitFor(() => expect(languageSelect).not.toBeDisabled());
  return languageSelect;
}

async function chooseSelectOption(
  user: ReturnType<typeof userEvent.setup>,
  select: HTMLElement,
  optionName: string,
) {
  await user.click(select);
  await user.click(await screen.findByRole("option", { name: optionName }));
}

async function fillMeaningDialog(
  user: ReturnType<typeof userEvent.setup>,
  {
    type = "verb",
    description = "A building",
    languageCode = "en",
    translation = "house",
  }: {
    type?: string;
    description?: string;
    languageCode?: string;
    translation?: string;
  } = {},
) {
  const imageInput = screen.getByLabelText("Image");
  await user.upload(imageInput, imageFile());

  await chooseSelectOption(
    user,
    screen.getByRole("combobox", { name: "Type" }),
    type,
  );
  await user.type(screen.getByLabelText("Description"), description);

  const languageSelect = await waitForLanguagesReady();
  await chooseSelectOption(user, languageSelect, languageCode);
  await user.type(
    within(translationRow(0)).getByLabelText("Translation"),
    translation,
  );
}

async function addMeaning(
  user: ReturnType<typeof userEvent.setup>,
  values?: Parameters<typeof fillMeaningDialog>[1],
) {
  await openAddMeaning(user);
  await fillMeaningDialog(user, values);
  await user.click(screen.getByRole("button", { name: "Save" }));
  await waitFor(() =>
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
  );
}

describe("CreateWordForm", () => {
  it("renders the basic word fields with their initial values", () => {
    renderForm();

    expect(
      screen.getByRole("heading", { name: "Add word" }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Word")).toHaveValue("");
    expect(screen.getByLabelText("Transcription")).toHaveValue("");
    expect(screen.getByLabelText("Importance")).toHaveValue(50);
    expect(
      screen.getByRole("button", { name: "Submit" }),
    ).toBeInTheDocument();
  });

  it("shows required errors when submitting an empty form", async () => {
    const user = userEvent.setup();
    renderForm();

    await user.click(screen.getByRole("button", { name: "Submit" }));

    expect(await screen.findByText("Word is required")).toBeInTheDocument();
    expect(
      await screen.findByText("Transcription is required"),
    ).toBeInTheDocument();
    expect(await screen.findByText("Meanings are missing")).toBeInTheDocument();
    expect(screen.getByText("0 / 1 minimum")).toBeInTheDocument();
  });

  it("rejects a whitespace-only word", async () => {
    const user = userEvent.setup();
    renderForm();

    await user.type(screen.getByLabelText("Word"), "   ");
    await user.type(screen.getByLabelText("Transcription"), "strom");
    await user.click(screen.getByRole("button", { name: "Submit" }));

    expect(await screen.findByText("Word is required")).toBeInTheDocument();
  });

  it("rejects an importance outside the 0-100 range", async () => {
    const user = userEvent.setup();
    renderForm();

    await user.type(screen.getByLabelText("Word"), "strom");
    await user.type(screen.getByLabelText("Transcription"), "strom");
    const importance = screen.getByLabelText("Importance");
    await user.clear(importance);
    await user.type(importance, "101");
    await user.click(screen.getByRole("button", { name: "Submit" }));

    await waitFor(() =>
      expect(importance).toHaveAttribute("aria-invalid", "true"),
    );
    const importanceField = importance.closest('[data-slot="field"]');
    expect(importanceField).not.toBeNull();
    expect(within(importanceField as HTMLElement).getByRole("alert")).toHaveTextContent(
      /100/,
    );
  });

  it("clears the meanings section error once a meaning is added after a failed submit", async () => {
    const user = userEvent.setup();
    renderForm();

    await user.click(screen.getByRole("button", { name: "Submit" }));
    expect(await screen.findByText("Meanings are missing")).toBeInTheDocument();

    await addMeaning(user);

    await waitFor(() =>
      expect(screen.queryByText("Meanings are missing")).not.toBeInTheDocument(),
    );
  });

  it("offers all eight word types with noun as the default", async () => {
    const user = userEvent.setup();
    renderForm();

    await openAddMeaning(user);
    const typeSelect = screen.getByRole("combobox", { name: "Type" });
    expect(typeSelect).toHaveTextContent("noun");

    await user.click(typeSelect);
    for (const type of [
      "noun",
      "verb",
      "adjective",
      "adverb",
      "pronoun",
      "preposition",
      "conjunction",
      "interjection",
    ]) {
      expect(
        await screen.findByRole("option", { name: type }),
      ).toBeInTheDocument();
    }
  });

  it("adds a meaning through the dialog and shows its summary", async () => {
    const user = userEvent.setup();
    renderForm();

    expect(
      screen.getByRole("button", { name: "Add meaning" }),
    ).toBeInTheDocument();
    expect(screen.getByText("0 / 1 minimum")).toBeInTheDocument();

    await openAddMeaning(user);
    expect(
      screen.getByRole("heading", { name: "Add meaning" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "Type" })).toHaveTextContent(
      "noun",
    );

    await fillMeaningDialog(user, {
      type: "verb",
      description: "A building",
      languageCode: "en",
      translation: "house",
    });

    await user.click(screen.getByRole("button", { name: "Add translation" }));
    const secondRow = translationRow(1);
    await chooseSelectOption(
      user,
      await waitForLanguagesReadyIn(secondRow),
      "cs",
    );
    await user.type(within(secondRow).getByLabelText("Translation"), "dum");

    await user.click(screen.getByRole("button", { name: "Save" }));

    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );

    expect(screen.getByText("1 / 1 minimum")).toBeInTheDocument();
    expect(screen.getByText("verb")).toBeInTheDocument();
    expect(screen.getByText("A building")).toBeInTheDocument();
    expect(screen.getByText("2 translations")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Edit" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Remove" })).toBeInTheDocument();
  });

  it("shows inline validation errors for missing image and translation language", async () => {
    const user = userEvent.setup();
    renderForm();

    await openAddMeaning(user);
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(await screen.findByText("Image is required")).toBeInTheDocument();
    expect(
      await screen.findByText("LanguageId is missing"),
    ).toBeInTheDocument();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("previews, replaces, and clears the selected image", async () => {
    const user = userEvent.setup();
    renderForm();

    await openAddMeaning(user);
    const imageInput = screen.getByLabelText("Image");
    expect(imageInput).toHaveAttribute("accept", "image/*");

    await user.upload(imageInput, imageFile("first.png"));
    expect(
      screen.getByRole("img", { name: "Meaning image preview" }),
    ).toBeInTheDocument();
    expect(screen.getByText("first.png")).toBeInTheDocument();

    await user.upload(imageInput, imageFile("second.png"));
    expect(screen.getAllByRole("img", { name: "Meaning image preview" })).toHaveLength(
      1,
    );
    expect(screen.getByText("second.png")).toBeInTheDocument();
    expect(screen.queryByText("first.png")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Clear image" }));
    expect(
      screen.queryByRole("img", { name: "Meaning image preview" }),
    ).not.toBeInTheDocument();
    expect(screen.queryByText("second.png")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(await screen.findByText("Image is required")).toBeInTheDocument();
  });

  it("rejects an image over 3 MB and a non-image file with readable errors", async () => {
    const user = userEvent.setup({ applyAccept: false });
    renderForm();

    await openAddMeaning(user);
    const imageInput = screen.getByLabelText("Image");

    await user.upload(
      imageInput,
      new File([new Uint8Array(3 * 1024 * 1024 + 1)], "big.png", {
        type: "image/png",
      }),
    );
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(
      await screen.findByText("Max file size is 3 MB"),
    ).toBeInTheDocument();

    await user.upload(imageInput, imageFile("notes.txt", "text/plain"));
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(
      await screen.findByText("File must be an image"),
    ).toBeInTheDocument();
  });

  it("edits a saved meaning with prefilled values and updates its summary", async () => {
    const user = userEvent.setup();
    renderForm();

    await addMeaning(user, {
      type: "verb",
      description: "A building",
      languageCode: "en",
      translation: "house",
    });

    await user.click(screen.getByRole("button", { name: "Edit" }));

    expect(
      await screen.findByRole("heading", { name: "Edit meaning" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "Type" })).toHaveTextContent(
      "verb",
    );
    expect(screen.getByLabelText("Description")).toHaveValue("A building");
    expect(
      screen.getByRole("img", { name: "Meaning image preview" }),
    ).toBeInTheDocument();

    const languageSelect = within(translationRow(0)).getByLabelText("Language");
    await waitFor(() => expect(languageSelect).toHaveTextContent("en"));
    expect(
      within(translationRow(0)).getByLabelText("Translation"),
    ).toHaveValue("house");

    await user.clear(screen.getByLabelText("Description"));
    await user.type(screen.getByLabelText("Description"), "A home");
    await chooseSelectOption(
      user,
      screen.getByRole("combobox", { name: "Type" }),
      "noun",
    );
    await user.click(screen.getByRole("button", { name: "Save" }));

    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );

    expect(screen.getByText("noun")).toBeInTheDocument();
    expect(screen.getByText("A home")).toBeInTheDocument();
    expect(screen.queryByText("A building")).not.toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Edit" })).toHaveLength(1);
    expect(screen.getByText("1 / 1 minimum")).toBeInTheDocument();
  });

  it("removes a saved meaning", async () => {
    const user = userEvent.setup();
    renderForm();

    await addMeaning(user);
    expect(screen.getByText("A building")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Remove" }));

    expect(screen.queryByText("A building")).not.toBeInTheDocument();
    expect(screen.getByText("0 / 1 minimum")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add meaning" })).toBeInTheDocument();
  });

  it("keeps at least one translation row", async () => {
    const user = userEvent.setup();
    renderForm();

    await openAddMeaning(user);

    const removeButtons = () =>
      screen.getAllByRole("button", { name: "Remove translation" });

    expect(
      screen.getAllByRole("group", { name: /^Translation \d+$/ }),
    ).toHaveLength(1);
    expect(removeButtons()[0]).toBeDisabled();

    await user.click(screen.getByRole("button", { name: "Add translation" }));
    expect(
      screen.getAllByRole("group", { name: /^Translation \d+$/ }),
    ).toHaveLength(2);
    expect(removeButtons()[1]).toBeEnabled();

    await user.click(removeButtons()[1]);
    expect(
      screen.getAllByRole("group", { name: /^Translation \d+$/ }),
    ).toHaveLength(1);
    expect(removeButtons()[0]).toBeDisabled();

    await user.click(screen.getByRole("button", { name: "Add translation" }));
    await user.click(removeButtons()[0]);
    expect(
      screen.getAllByRole("group", { name: /^Translation \d+$/ }),
    ).toHaveLength(1);
  });

  it("disables the language select while loading and then shows language codes", async () => {
    const user = userEvent.setup();
    let resolveLanguages!: (response: Response) => void;
    const languagesResponse = new Promise<Response>((resolve) => {
      resolveLanguages = resolve;
    });

    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url =
        typeof input === "string"
          ? input
          : input instanceof URL
            ? input.href
            : input.url;
      const pathname = new URL(url, "http://localhost").pathname;

      if (pathname === "/api/languages") {
        return languagesResponse;
      }

      return jsonResponse([]);
    });
    vi.stubGlobal("fetch", fetchMock);

    renderWithQueryClient(<CreateWordForm />);
    await openAddMeaning(user);

    const languageSelect = within(translationRow(0)).getByLabelText("Language");
    expect(languageSelect).toBeDisabled();
    expect(languageSelect).toHaveTextContent(/loading/i);

    await act(async () => {
      resolveLanguages(jsonResponse(languages));
    });

    await waitFor(() => expect(languageSelect).not.toBeDisabled());
    await user.click(languageSelect);
    expect(await screen.findByRole("option", { name: "en" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "cs" })).toBeInTheDocument();
  });

  it("shows an inline error when languages fail to load", async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => jsonResponse({ message: "Server error" }, 500)),
    );

    renderWithQueryClient(<CreateWordForm />);
    await openAddMeaning(user);

    expect(
      await screen.findByText("Failed to load languages"),
    ).toBeInTheDocument();
    expect(
      within(translationRow(0)).getByLabelText("Language"),
    ).toBeDisabled();
  });

  it("discards dialog changes on cancel and reopens a clean create form", async () => {
    const user = userEvent.setup();
    renderForm();

    await openAddMeaning(user);
    await user.type(screen.getByLabelText("Description"), "Temporary");
    await user.click(screen.getByRole("button", { name: "Cancel" }));

    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    expect(screen.queryByText("Temporary")).not.toBeInTheDocument();

    await openAddMeaning(user);
    expect(screen.getByLabelText("Description")).toHaveValue("");
    expect(screen.getByRole("combobox", { name: "Type" })).toHaveTextContent(
      "noun",
    );
  });
});

async function waitForLanguagesReadyIn(row: HTMLElement) {
  const languageSelect = within(row).getByLabelText("Language");
  await waitFor(() => expect(languageSelect).not.toBeDisabled());
  return languageSelect;
}
