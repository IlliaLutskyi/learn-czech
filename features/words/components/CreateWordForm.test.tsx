import {
  act,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import CreateWordForm from "./CreateWordForm";
import {
  jsonResponse,
  mockFetch,
  mockFetchJson,
  renderWithQueryClient,
} from "../test-utils";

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

function imageFile(name = "house.png", type = "image/png") {
  return new File(["image-bytes"], name, { type });
}

function translationRow(index: number) {
  return screen.getByRole("group", { name: `Translation ${index + 1}` });
}

function tipRow(index: number) {
  return screen.getByRole("group", { name: `Tip ${index + 1}` });
}

async function openAddMeaning(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole("button", { name: "Add meaning" }));
  return screen.findByRole("dialog");
}

async function waitForLanguagesReady(row = translationRow(0)) {
  const languageSelect = within(row).getByLabelText("Language");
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
  await saveDialog(user);
}

async function saveDialog(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole("button", { name: "Save" }));
  await waitFor(() =>
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
  );
}

async function addQuote(
  user: ReturnType<typeof userEvent.setup>,
  quote = "Knowledge is power",
) {
  await user.click(screen.getByRole("button", { name: "Add quote" }));
  await user.type(await screen.findByLabelText("Quote"), quote);
  await saveDialog(user);
}

async function openEditMeaningDialog(
  user: ReturnType<typeof userEvent.setup>,
) {
  await user.click(screen.getByRole("button", { name: "Edit" }));
  await screen.findByRole("heading", { name: "Edit meaning" });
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

  it("shows the quotes minimum error and progress after submitting without quotes", async () => {
    const user = userEvent.setup();
    renderForm();

    await user.click(screen.getByRole("button", { name: "Submit" }));

    expect(
      await screen.findByText("At least 4 quotes are required"),
    ).toBeInTheDocument();
    expect(screen.getByText("0 / 4 minimum")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Add quote" }),
    ).toBeInTheDocument();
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
    await waitFor(() => {
      const alerts = screen.getAllByRole("alert");
      expect(
        alerts.some((alert) => alert.textContent?.includes("100")),
      ).toBe(true);
    });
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

  it("adds a quote through the dialog with trimmed text and shows its summary", async () => {
    const user = userEvent.setup();
    renderForm();

    await user.click(screen.getByRole("button", { name: "Add quote" }));
    expect(
      await screen.findByRole("heading", { name: "Add quote" }),
    ).toBeInTheDocument();

    await user.type(screen.getByLabelText("Quote"), "  Knowledge is power  ");
    await user.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );

    expect(screen.getByText("Knowledge is power")).toBeInTheDocument();
    expect(screen.getByText("1 / 4 minimum")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Edit" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Remove" })).toBeInTheDocument();
  });

  it("edits a saved quote with prefilled text and updates its summary", async () => {
    const user = userEvent.setup();
    renderForm();

    await addQuote(user, "Knowledge is power");
    await user.click(screen.getByRole("button", { name: "Edit" }));

    expect(
      await screen.findByRole("heading", { name: "Edit quote" }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Quote")).toHaveValue("Knowledge is power");

    await user.clear(screen.getByLabelText("Quote"));
    await user.type(screen.getByLabelText("Quote"), "Time is money");
    await saveDialog(user);

    expect(screen.getByText("Time is money")).toBeInTheDocument();
    expect(screen.queryByText("Knowledge is power")).not.toBeInTheDocument();
    expect(screen.getByText("1 / 4 minimum")).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Edit" })).toHaveLength(1);
  });

  it("removes quotes and keeps the minimum error in sync with the count", async () => {
    const user = userEvent.setup();
    renderForm();

    await addQuote(user, "Quote one");
    await addQuote(user, "Quote two");
    await addQuote(user, "Quote three");
    await addQuote(user, "Quote four");
    expect(screen.getByText("4 / 4 minimum")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Submit" }));
    expect(
      screen.queryByText("At least 4 quotes are required"),
    ).not.toBeInTheDocument();

    const quoteRow = screen.getByText("Quote two").closest("li");
    expect(quoteRow).not.toBeNull();
    await user.click(
      within(quoteRow as HTMLElement).getByRole("button", { name: "Remove" }),
    );

    expect(screen.queryByText("Quote two")).not.toBeInTheDocument();
    expect(screen.getByText("3 / 4 minimum")).toBeInTheDocument();
    expect(
      await screen.findByText("At least 4 quotes are required"),
    ).toBeInTheDocument();

    await addQuote(user, "Quote five");
    expect(screen.getByText("4 / 4 minimum")).toBeInTheDocument();
    await waitFor(() =>
      expect(
        screen.queryByText("At least 4 quotes are required"),
      ).not.toBeInTheDocument(),
    );
  });

  it("validates a quote in the dialog with inline errors and keeps it open", async () => {
    const user = userEvent.setup();
    renderForm();

    await user.click(screen.getByRole("button", { name: "Add quote" }));
    await screen.findByRole("heading", { name: "Add quote" });
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(await screen.findByText("Quote is required")).toBeInTheDocument();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByLabelText("Quote")).toHaveAttribute(
      "aria-invalid",
      "true",
    );

    await user.type(screen.getByLabelText("Quote"), "   ");
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(await screen.findByText("Quote is required")).toBeInTheDocument();
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    await user.clear(screen.getByLabelText("Quote"));
    await user.type(screen.getByLabelText("Quote"), "Practice makes perfect");
    await saveDialog(user);
    expect(screen.getByText("Practice makes perfect")).toBeInTheDocument();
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
      await waitForLanguagesReady(secondRow),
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

  it("adds optional tips to a meaning and prefills them when editing", async () => {
    const user = userEvent.setup();
    renderForm();

    await openAddMeaning(user);
    expect(screen.getByRole("heading", { name: "Tips" })).toBeInTheDocument();
    expect(
      screen.queryByRole("group", { name: /^Tip \d+$/ }),
    ).not.toBeInTheDocument();

    await fillMeaningDialog(user, {
      type: "noun",
      description: "A greeting",
      languageCode: "cs",
      translation: "ahoj",
    });

    await user.click(screen.getByRole("button", { name: "Add tip" }));
    await user.type(
      within(tipRow(0)).getByLabelText("Description"),
      "  Used in greetings  ",
    );
    await user.type(
      within(tipRow(0)).getByLabelText("Example"),
      "  Dobrý den  ",
    );

    await user.click(screen.getByRole("button", { name: "Add tip" }));
    await user.type(
      within(tipRow(1)).getByLabelText("Description"),
      "Informal",
    );
    await user.type(within(tipRow(1)).getByLabelText("Example"), "Ahoj");

    expect(
      screen.queryByRole("spinbutton", { name: /order/i }),
    ).not.toBeInTheDocument();

    await saveDialog(user);
    await openEditMeaningDialog(user);

    expect(screen.getAllByRole("group", { name: /^Tip \d+$/ })).toHaveLength(2);
    expect(
      within(tipRow(0)).getByLabelText("Description"),
    ).toHaveValue("Used in greetings");
    expect(within(tipRow(0)).getByLabelText("Example")).toHaveValue(
      "Dobrý den",
    );
    expect(
      within(tipRow(1)).getByLabelText("Description"),
    ).toHaveValue("Informal");
    expect(within(tipRow(1)).getByLabelText("Example")).toHaveValue("Ahoj");
    expect(
      screen.queryByRole("spinbutton", { name: /order/i }),
    ).not.toBeInTheDocument();
  });

  it("edits prefilled tips and persists tip additions and removals", async () => {
    const user = userEvent.setup();
    renderForm();

    await openAddMeaning(user);
    await fillMeaningDialog(user, {
      description: "A greeting",
      languageCode: "cs",
      translation: "ahoj",
    });
    await user.click(screen.getByRole("button", { name: "Add tip" }));
    await user.type(within(tipRow(0)).getByLabelText("Description"), "Formal");
    await user.type(within(tipRow(0)).getByLabelText("Example"), "Dobrý den");
    await user.click(screen.getByRole("button", { name: "Add tip" }));
    await user.type(
      within(tipRow(1)).getByLabelText("Description"),
      "Informal",
    );
    await user.type(within(tipRow(1)).getByLabelText("Example"), "Ahoj");
    await saveDialog(user);
    await openEditMeaningDialog(user);
    expect(within(tipRow(0)).getByLabelText("Description")).toHaveValue(
      "Formal",
    );
    expect(within(tipRow(1)).getByLabelText("Description")).toHaveValue(
      "Informal",
    );

    await user.click(
      within(tipRow(0)).getByRole("button", { name: "Remove tip" }),
    );
    expect(screen.getAllByRole("group", { name: /^Tip \d+$/ })).toHaveLength(1);
    expect(within(tipRow(0)).getByLabelText("Description")).toHaveValue(
      "Informal",
    );
    await user.clear(within(tipRow(0)).getByLabelText("Description"));
    await user.type(within(tipRow(0)).getByLabelText("Description"), " Updated ");
    await saveDialog(user);
    await openEditMeaningDialog(user);
    expect(screen.getAllByRole("group", { name: /^Tip \d+$/ })).toHaveLength(1);
    expect(within(tipRow(0)).getByLabelText("Description")).toHaveValue(
      "Updated",
    );
    expect(within(tipRow(0)).getByLabelText("Example")).toHaveValue("Ahoj");

    await user.click(
      within(tipRow(0)).getByRole("button", { name: "Remove tip" }),
    );
    expect(
      screen.queryByRole("group", { name: /^Tip \d+$/ }),
    ).not.toBeInTheDocument();
    await saveDialog(user);
    await openEditMeaningDialog(user);
    expect(
      screen.queryByRole("group", { name: /^Tip \d+$/ }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add tip" })).toBeInTheDocument();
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

    mockFetch((pathname) =>
      pathname === "/api/languages" ? languagesResponse : jsonResponse([]),
    );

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
    mockFetch(() => jsonResponse({ message: "Server error" }, 500));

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
