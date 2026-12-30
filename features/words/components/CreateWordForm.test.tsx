import {
  act,
  fireEvent,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Toaster } from "@/components/ui/toast";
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

const categories = [
  { id: "cat-food", name: "Food" },
  { id: "cat-travel", name: "Travel" },
  { id: "cat-home", name: "Home" },
];

const words = [
  { id: "word-house", word: "house" },
  { id: "word-home", word: "home" },
  { id: "word-horse", word: "horse" },
  { id: "word-tree", word: "tree" },
];

function renderForm({
  languageData = languages,
  categoryData = [],
  wordData = [],
  withToaster = false,
}: {
  languageData?: unknown;
  categoryData?: unknown;
  wordData?: unknown;
  withToaster?: boolean;
} = {}) {
  const fetchMock = mockFetchJson({
    "/api/categories": categoryData,
    "/api/languages": languageData,
    "/api/words": wordData,
  });

  const result = renderWithQueryClient(
    withToaster ? (
      <>
        <CreateWordForm />
        <Toaster />
      </>
    ) : (
      <CreateWordForm />
    ),
  );

  return { ...result, fetchMock };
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

async function openAddSimilarWord(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole("button", { name: "Add similar word" }));
  const dialog = await screen.findByRole("dialog");
  const search = within(dialog).getByRole("combobox", {
    name: "Search words",
  });
  return { dialog, search };
}

async function waitForWordsReady(search: HTMLElement) {
  await waitFor(() => expect(search).toBeEnabled());
  return search;
}

async function addSimilarWord(
  user: ReturnType<typeof userEvent.setup>,
  {
    word = "tree",
    difference = "A tall plant",
  }: { word?: string; difference?: string } = {},
) {
  const { dialog, search } = await openAddSimilarWord(user);
  await waitForWordsReady(search);
  await user.type(search, word);
  await user.click(await screen.findByRole("option", { name: word }));
  await user.type(within(dialog).getByLabelText("Difference"), difference);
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
    expect(
      within(screen.getByRole("region", { name: "Meanings" })).getByText(
        "0 / 1 minimum",
      ),
    ).toBeInTheDocument();
    const similarWordsRegion = screen.getByRole("region", {
      name: "Similar words",
    });
    expect(within(similarWordsRegion).queryByRole("alert")).not.toBeInTheDocument();
    expect(
      within(similarWordsRegion).getByRole("button", {
        name: "Add similar word",
      }),
    ).toBeInTheDocument();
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

  it("shows the metrics minimum error and progress after submitting without metrics", async () => {
    const user = userEvent.setup();
    renderForm();

    await user.click(screen.getByRole("button", { name: "Submit" }));

    expect(await screen.findByText("Metrics are missing")).toBeInTheDocument();
    const metricsRegion = screen.getByRole("region", { name: "Metrics" });
    expect(within(metricsRegion).getByText("0 / 1 minimum")).toBeInTheDocument();
    expect(
      within(metricsRegion).getByRole("button", { name: "Edit metrics" }),
    ).toBeInTheDocument();
  });

  it("renders categories in the metrics table and saves only filled rows", async () => {
    const user = userEvent.setup();
    renderForm({ categoryData: categories });

    await user.click(screen.getByRole("button", { name: "Edit metrics" }));
    expect(
      await screen.findByRole("heading", { name: "Edit metrics" }),
    ).toBeInTheDocument();

    const dialog = screen.getByRole("dialog");
    expect(
      await within(dialog).findByRole("columnheader", { name: "Name" }),
    ).toBeInTheDocument();
    expect(
      within(dialog).getByRole("columnheader", { name: "Relativity" }),
    ).toBeInTheDocument();
    expect(await within(dialog).findByText("Food")).toBeInTheDocument();
    expect(within(dialog).getByText("Travel")).toBeInTheDocument();
    expect(within(dialog).getByText("Home")).toBeInTheDocument();

    await user.type(
      within(dialog).getByLabelText("Relativity for Food"),
      "80",
    );
    await user.type(
      within(dialog).getByLabelText("Relativity for Home"),
      "0",
    );
    await saveDialog(user);

    const metricsRegion = screen.getByRole("region", { name: "Metrics" });
    expect(
      within(metricsRegion).getByText("Food → 80"),
    ).toBeInTheDocument();
    expect(
      within(metricsRegion).getByText("Home → 0"),
    ).toBeInTheDocument();
    expect(
      within(metricsRegion).queryByText(/Travel/),
    ).not.toBeInTheDocument();
    expect(
      within(metricsRegion).getByText("2 / 1 minimum"),
    ).toBeInTheDocument();
  });

  it("blocks saving metrics when all cells are blank or a filled value is invalid", async () => {
    const user = userEvent.setup();
    renderForm({ categoryData: categories });

    await user.click(screen.getByRole("button", { name: "Edit metrics" }));
    const dialog = await screen.findByRole("dialog");
    await within(dialog).findByText("Food");
    const saveButton = within(dialog).getByRole("button", { name: "Save" });

    await user.click(saveButton);
    expect(
      await within(dialog).findByText("Metrics are missing"),
    ).toBeInTheDocument();
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    const relativityInput = within(dialog).getByLabelText(
      "Relativity for Food",
    );
    await user.type(relativityInput, "101");
    await user.click(saveButton);
    expect(
      await within(dialog).findByText(
        "Relativity must be an integer from 0 to 100",
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    await user.clear(relativityInput);
    await user.type(relativityInput, "25.5");
    await user.click(saveButton);
    expect(
      await within(dialog).findByText(
        "Relativity must be an integer from 0 to 100",
      ),
    ).toBeInTheDocument();

    await user.clear(relativityInput);
    await user.type(relativityInput, "50");
    await saveDialog(user);
    expect(screen.getByText("Food → 50")).toBeInTheDocument();
  });

  it("prefills saved metrics when editing and replaces the whole set on save", async () => {
    const user = userEvent.setup();
    renderForm({ categoryData: categories });

    await user.click(screen.getByRole("button", { name: "Edit metrics" }));
    let dialog = await screen.findByRole("dialog");
    await within(dialog).findByText("Food");
    await user.type(
      within(dialog).getByLabelText("Relativity for Food"),
      "80",
    );
    await user.type(
      within(dialog).getByLabelText("Relativity for Travel"),
      "30",
    );
    await saveDialog(user);

    let metricsRegion = screen.getByRole("region", { name: "Metrics" });
    expect(within(metricsRegion).getByText("Food → 80")).toBeInTheDocument();
    expect(within(metricsRegion).getByText("Travel → 30")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Edit metrics" }));
    dialog = await screen.findByRole("dialog");
    await within(dialog).findByText("Food");
    await waitFor(() =>
      expect(
        within(dialog).getByLabelText("Relativity for Food"),
      ).toHaveValue(80),
    );
    expect(
      within(dialog).getByLabelText("Relativity for Travel"),
    ).toHaveValue(30);
    expect(
      within(dialog).getByLabelText("Relativity for Home"),
    ).toHaveValue(null);

    const foodInput = within(dialog).getByLabelText("Relativity for Food");
    const travelInput = within(dialog).getByLabelText(
      "Relativity for Travel",
    );
    await user.clear(foodInput);
    await user.clear(travelInput);
    await user.type(travelInput, "55");
    await saveDialog(user);

    metricsRegion = screen.getByRole("region", { name: "Metrics" });
    expect(within(metricsRegion).queryByText(/Food/)).not.toBeInTheDocument();
    expect(within(metricsRegion).getByText("Travel → 55")).toBeInTheDocument();
    expect(within(metricsRegion).getAllByRole("listitem")).toHaveLength(1);
    expect(within(metricsRegion).getByText("1 / 1 minimum")).toBeInTheDocument();
  });

  it("shows a loading state while categories are fetched and then renders the table", async () => {
    const user = userEvent.setup();
    let resolveCategories!: (response: Response) => void;
    const categoriesResponse = new Promise<Response>((resolve) => {
      resolveCategories = resolve;
    });

    mockFetch((pathname) =>
      pathname === "/api/categories"
        ? categoriesResponse
        : jsonResponse([]),
    );

    renderWithQueryClient(<CreateWordForm />);
    await user.click(screen.getByRole("button", { name: "Edit metrics" }));
    const dialog = await screen.findByRole("dialog");

    expect(
      within(dialog).getByText("Loading categories..."),
    ).toBeInTheDocument();
    expect(
      within(dialog).getByRole("button", { name: "Save" }),
    ).toBeDisabled();
    expect(within(dialog).queryByRole("table")).not.toBeInTheDocument();

    await act(async () => {
      resolveCategories(jsonResponse(categories));
    });

    expect(await within(dialog).findByText("Food")).toBeInTheDocument();
    expect(within(dialog).getByRole("table")).toBeInTheDocument();
    expect(
      within(dialog).getByRole("button", { name: "Save" }),
    ).toBeEnabled();
  });

  it("shows an error state when categories fail to load", async () => {
    const user = userEvent.setup();
    mockFetch((pathname) =>
      pathname === "/api/categories"
        ? jsonResponse({ message: "Server error" }, 500)
        : jsonResponse([]),
    );

    renderWithQueryClient(<CreateWordForm />);
    await user.click(screen.getByRole("button", { name: "Edit metrics" }));
    const dialog = await screen.findByRole("dialog");

    expect(
      await within(dialog).findByText("Failed to load categories"),
    ).toBeInTheDocument();
    expect(within(dialog).queryByRole("table")).not.toBeInTheDocument();
    expect(
      within(dialog).getByRole("button", { name: "Save" }),
    ).toBeDisabled();
  });

  it("removes a saved metric row and syncs the metrics error after submit", async () => {
    const user = userEvent.setup();
    renderForm({ categoryData: categories });

    await user.click(screen.getByRole("button", { name: "Edit metrics" }));
    const dialog = await screen.findByRole("dialog");
    await within(dialog).findByText("Food");
    await user.type(
      within(dialog).getByLabelText("Relativity for Food"),
      "80",
    );
    await saveDialog(user);

    await user.click(screen.getByRole("button", { name: "Submit" }));
    const metricsRegion = screen.getByRole("region", { name: "Metrics" });
    expect(
      within(metricsRegion).queryByText("Metrics are missing"),
    ).not.toBeInTheDocument();

    await user.click(
      within(metricsRegion).getByRole("button", { name: "Remove" }),
    );
    expect(within(metricsRegion).queryByText(/Food/)).not.toBeInTheDocument();
    expect(within(metricsRegion).getByText("0 / 1 minimum")).toBeInTheDocument();
    expect(
      await within(metricsRegion).findByText("Metrics are missing"),
    ).toBeInTheDocument();
  });

  it("opens the similar-word dialog and shows a loading state while words are fetched", async () => {
    const user = userEvent.setup();
    let resolveWords!: (response: Response) => void;
    const wordsResponse = new Promise<Response>((resolve) => {
      resolveWords = resolve;
    });

    mockFetch((pathname) =>
      pathname === "/api/words" ? wordsResponse : jsonResponse([]),
    );

    renderWithQueryClient(<CreateWordForm />);
    const { dialog, search } = await openAddSimilarWord(user);

    expect(
      within(dialog).getByRole("heading", { name: "Add similar word" }),
    ).toBeInTheDocument();
    expect(
      within(dialog).getByText("Loading words..."),
    ).toBeInTheDocument();
    expect(search).toBeDisabled();

    await act(async () => {
      resolveWords(jsonResponse(words));
    });

    await waitFor(() => expect(search).toBeEnabled());
    expect(
      within(dialog).queryByText("Loading words..."),
    ).not.toBeInTheDocument();
  });

  it("filters words case-insensitively, selects one, and saves a similar word summary", async () => {
    const user = userEvent.setup();
    renderForm({ wordData: words });

    const { dialog, search } = await openAddSimilarWord(user);
    await waitForWordsReady(search);

    await user.type(search, "HO");
    expect(
      await screen.findByRole("option", { name: "house" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "home" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "horse" })).toBeInTheDocument();
    expect(
      screen.queryByRole("option", { name: "tree" }),
    ).not.toBeInTheDocument();

    await user.clear(search);
    await user.type(search, "TR");
    expect(
      await screen.findByRole("option", { name: "tree" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("option", { name: "house" }),
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole("option", { name: "tree" }));
    expect(search).toHaveValue("tree");

    await user.type(
      within(dialog).getByLabelText("Difference"),
      "  A tall plant  ",
    );
    await saveDialog(user);

    const region = screen.getByRole("region", { name: "Similar words" });
    expect(within(region).getByText("tree")).toBeInTheDocument();
    expect(within(region).getByText("A tall plant")).toBeInTheDocument();
    expect(within(region).getByRole("button", { name: "Edit" })).toBeInTheDocument();
    expect(
      within(region).getByRole("button", { name: "Remove" }),
    ).toBeInTheDocument();
    expect(
      within(region).queryByText(/minimum/),
    ).not.toBeInTheDocument();
  });

  it("shows an inline error when saving a similar word without choosing a word", async () => {
    const user = userEvent.setup();
    renderForm({ wordData: words });

    const { dialog, search } = await openAddSimilarWord(user);
    await waitForWordsReady(search);

    await user.click(within(dialog).getByRole("button", { name: "Save" }));

    expect(
      await within(dialog).findByText("SimilarWordId is missing"),
    ).toBeInTheDocument();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(search).toHaveAttribute("aria-invalid", "true");
  });

  it("edits a similar word with prefilled values, allows changing the word, and removes it", async () => {
    const user = userEvent.setup();
    renderForm({ wordData: words });
    await addSimilarWord(user);

    let region = screen.getByRole("region", { name: "Similar words" });
    await user.click(within(region).getByRole("button", { name: "Edit" }));
    const dialog = await screen.findByRole("dialog");
    expect(
      within(dialog).getByRole("heading", { name: "Edit similar word" }),
    ).toBeInTheDocument();
    const editSearch = within(dialog).getByRole("combobox", {
      name: "Search words",
    });
    await waitFor(() => expect(editSearch).toHaveValue("tree"));
    expect(within(dialog).getByLabelText("Difference")).toHaveValue(
      "A tall plant",
    );

    await user.clear(editSearch);
    await user.type(editSearch, "home");
    await user.click(await screen.findByRole("option", { name: "home" }));
    expect(editSearch).toHaveValue("home");
    const difference = within(dialog).getByLabelText("Difference");
    await user.clear(difference);
    await user.type(difference, "  A place to live  ");
    await saveDialog(user);

    region = screen.getByRole("region", { name: "Similar words" });
    expect(within(region).queryByText("tree")).not.toBeInTheDocument();
    expect(within(region).getByText("home")).toBeInTheDocument();
    expect(within(region).getByText("A place to live")).toBeInTheDocument();

    await user.click(within(region).getByRole("button", { name: "Remove" }));
    expect(within(region).queryByText("home")).not.toBeInTheDocument();
    expect(
      within(region).queryByText("A place to live"),
    ).not.toBeInTheDocument();
  });

  it("shows an error state when words fail to load", async () => {
    const user = userEvent.setup();
    mockFetch((pathname) =>
      pathname === "/api/words"
        ? jsonResponse({ message: "Server error" }, 500)
        : jsonResponse([]),
    );

    renderWithQueryClient(<CreateWordForm />);
    const { dialog, search } = await openAddSimilarWord(user);

    expect(
      await within(dialog).findByText("Failed to load words"),
    ).toBeInTheDocument();
    expect(search).toBeDisabled();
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

  it("discards quote dialog changes on cancel and reopens a clean create form", async () => {
    const user = userEvent.setup();
    renderForm();

    await user.click(screen.getByRole("button", { name: "Add quote" }));
    await user.type(await screen.findByLabelText("Quote"), "Temporary");
    await user.click(screen.getByRole("button", { name: "Cancel" }));

    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    expect(screen.queryByText("Temporary")).not.toBeInTheDocument();
    expect(screen.getByText("0 / 4 minimum")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Add quote" }));
    expect(await screen.findByLabelText("Quote")).toHaveValue("");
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
    expect(
      within(screen.getByRole("region", { name: "Meanings" })).getByText(
        "0 / 1 minimum",
      ),
    ).toBeInTheDocument();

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
    expect(
      within(screen.getByRole("region", { name: "Meanings" })).getByText(
        "0 / 1 minimum",
      ),
    ).toBeInTheDocument();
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

  it("validates the full form, logs the normalized payload, shows a toast, and resets on submit", async () => {
    const user = userEvent.setup();
    const logSpy = vi.spyOn(console, "log").mockImplementation(() => {});
    const { fetchMock } = renderForm({
      categoryData: categories,
      wordData: words,
      withToaster: true,
    });

    await user.type(screen.getByLabelText("Word"), "  STROM  ");
    await user.type(screen.getByLabelText("Transcription"), "strom");
    const importance = screen.getByLabelText("Importance");
    fireEvent.change(importance, { target: { value: "75" } });

    await openAddMeaning(user);
    await fillMeaningDialog(user, {
      type: "noun",
      description: "  A building  ",
      languageCode: "en",
      translation: "  House  ",
    });

    await user.click(screen.getByRole("button", { name: "Add translation" }));
    const secondTranslation = translationRow(1);
    await chooseSelectOption(
      user,
      await waitForLanguagesReady(secondTranslation),
      "cs",
    );
    await user.type(
      within(secondTranslation).getByLabelText("Translation"),
      "  Dum  ",
    );

    await user.click(screen.getByRole("button", { name: "Add tip" }));
    await user.type(
      within(tipRow(0)).getByLabelText("Description"),
      "  Formal  ",
    );
    await user.type(
      within(tipRow(0)).getByLabelText("Example"),
      "  Dobrý den  ",
    );
    await user.click(screen.getByRole("button", { name: "Add tip" }));
    await user.type(
      within(tipRow(1)).getByLabelText("Description"),
      "  Informal  ",
    );
    await user.type(within(tipRow(1)).getByLabelText("Example"), "  Ahoj  ");
    await saveDialog(user);

    await addMeaning(user, {
      type: "verb",
      description: "  To build  ",
      languageCode: "en",
      translation: "  Build  ",
    });

    await addQuote(user, "  Knowledge is power  ");
    await addQuote(user, "  Time is money  ");
    await addQuote(user, "  Practice makes perfect  ");
    await addQuote(user, "  Stay hungry  ");

    await user.click(screen.getByRole("button", { name: "Edit metrics" }));
    const metricsDialog = await screen.findByRole("dialog");
    await within(metricsDialog).findByText("Food");
    await user.type(
      within(metricsDialog).getByLabelText("Relativity for Food"),
      "80",
    );
    await user.type(
      within(metricsDialog).getByLabelText("Relativity for Travel"),
      "30",
    );
    await saveDialog(user);

    await addSimilarWord(user, {
      word: "tree",
      difference: "  A tall plant  ",
    });

    await user.click(screen.getByRole("button", { name: "Submit" }));

    expect(
      await screen.findByText("Word added successfully"),
    ).toBeInTheDocument();
    await waitFor(() => expect(logSpy).toHaveBeenCalledTimes(1));
    expect(logSpy).toHaveBeenCalledWith({
      word: "strom",
      importance: 75,
      transcription: "strom",
      meanings: [
        {
          image: expect.any(File),
          type: "noun",
          description: "A building",
          order: 0,
          translations: [
            { languageId: "lang-en", translation: "house" },
            { languageId: "lang-cs", translation: "dum" },
          ],
          tips: [
            { description: "Formal", example: "Dobrý den", order: 0 },
            { description: "Informal", example: "Ahoj", order: 1 },
          ],
        },
        {
          image: expect.any(File),
          type: "verb",
          description: "To build",
          order: 1,
          translations: [{ languageId: "lang-en", translation: "build" }],
          tips: [],
        },
      ],
      quotes: [
        { quote: "Knowledge is power" },
        { quote: "Time is money" },
        { quote: "Practice makes perfect" },
        { quote: "Stay hungry" },
      ],
      metrics: [
        { categoryId: "cat-food", relativity: 80 },
        { categoryId: "cat-travel", relativity: 30 },
      ],
      similarWords: [{ wordId: "word-tree", difference: "A tall plant" }],
    });

    expect(screen.getByLabelText("Word")).toHaveValue("");
    expect(screen.getByLabelText("Transcription")).toHaveValue("");
    expect(screen.getByLabelText("Importance")).toHaveValue(50);
    expect(
      screen.queryByRole("dialog", {
        name: /meaning|quote|metrics|similar word/i,
      }),
    ).not.toBeInTheDocument();
    expect(
      within(screen.getByRole("region", { name: "Meanings" })).getByText(
        "0 / 1 minimum",
      ),
    ).toBeInTheDocument();
    expect(
      within(screen.getByRole("region", { name: "Quotes" })).getByText(
        "0 / 4 minimum",
      ),
    ).toBeInTheDocument();
    expect(
      within(screen.getByRole("region", { name: "Metrics" })).getByText(
        "0 / 1 minimum",
      ),
    ).toBeInTheDocument();
    expect(
      within(screen.getByRole("region", { name: "Similar words" })).queryByText(
        "tree",
      ),
    ).not.toBeInTheDocument();
    expect(screen.queryByRole("listitem")).not.toBeInTheDocument();

    const fetchCalls = fetchMock.mock.calls as unknown as Array<
      [RequestInfo | URL, RequestInit?]
    >;
    for (const [input, init] of fetchCalls) {
      const url =
        typeof input === "string"
          ? input
          : input instanceof URL
            ? input.href
            : input.url;
      const pathname = new URL(url, "http://localhost").pathname;
      expect([
        "/api/categories",
        "/api/languages",
        "/api/words",
      ]).toContain(pathname);
      expect(init?.method ?? "GET").toBe("GET");
    }
  }, 30000);

  it("shows field and section errors across the form on invalid submit without resetting", async () => {
    const user = userEvent.setup();
    const logSpy = vi.spyOn(console, "log").mockImplementation(() => {});
    renderForm({
      categoryData: categories,
      wordData: words,
      withToaster: true,
    });

    await user.type(screen.getByLabelText("Word"), "   ");
    const importance = screen.getByLabelText("Importance");
    fireEvent.change(importance, { target: { value: "101" } });
    await addSimilarWord(user);

    await user.click(screen.getByRole("button", { name: "Submit" }));

    expect(await screen.findByText("Word is required")).toBeInTheDocument();
    expect(
      screen.getByText("Transcription is required"),
    ).toBeInTheDocument();
    expect(screen.getByText("Meanings are missing")).toBeInTheDocument();
    expect(
      screen.getByText("At least 4 quotes are required"),
    ).toBeInTheDocument();
    expect(screen.getByText("Metrics are missing")).toBeInTheDocument();
    await waitFor(() =>
      expect(importance).toHaveAttribute("aria-invalid", "true"),
    );
    await waitFor(() => {
      const alerts = screen.getAllByRole("alert");
      expect(
        alerts.some((alert) => alert.textContent?.includes("100")),
      ).toBe(true);
    });
    expect(screen.getByLabelText("Word")).toHaveValue("   ");
    expect(screen.getByLabelText("Transcription")).toHaveValue("");
    expect(importance).toHaveValue(101);
    expect(
      within(screen.getByRole("region", { name: "Similar words" })).getByText(
        "tree",
      ),
    ).toBeInTheDocument();
    expect(logSpy).not.toHaveBeenCalled();
    expect(
      screen.queryByText("Word added successfully"),
    ).not.toBeInTheDocument();
  });
});
