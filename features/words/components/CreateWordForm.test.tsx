import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import CreateWordForm from "./CreateWordForm";
import { mockFetchJson, renderWithQueryClient } from "../test-utils";

function renderForm() {
  mockFetchJson({
    "/api/categories": [],
    "/api/languages": [],
    "/api/words": [],
  });

  return renderWithQueryClient(<CreateWordForm />);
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

    const error = await screen.findByRole("alert");
    expect(error).toHaveTextContent(/100/);
  });
});
