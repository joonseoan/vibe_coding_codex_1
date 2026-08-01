import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Home from "./page";

describe("Kanban board", () => {
  it("starts with five named columns and seeded work", () => {
    render(<Home />);
    expect(screen.getByRole("heading", { name: "Launch planning" })).toBeInTheDocument();
    expect(screen.getByLabelText("Rename Backlog column")).toHaveValue("Backlog");
    expect(screen.getByText("Explore onboarding ideas")).toBeInTheDocument();
  });

  it("adds a card to the selected column", async () => {
    const user = userEvent.setup();
    render(<Home />);
    await user.click(screen.getAllByRole("button", { name: "Add item" })[1]);
    await user.type(screen.getByLabelText("Title"), "Share launch notes");
    await user.type(screen.getByLabelText(/Details/), "Send decisions to the team.");
    await user.click(screen.getAllByRole("button", { name: "Add item" }).at(-1)!);
    expect(screen.getByText("Share launch notes")).toBeInTheDocument();
    expect(screen.getByText("Send decisions to the team.")).toBeInTheDocument();
  });

  it("renames columns, deletes cards, and supports card drops", async () => {
    const user = userEvent.setup();
    render(<Home />);
    const backlog = screen.getByLabelText("Rename Backlog column");
    await user.clear(backlog);
    await user.type(backlog, "Ideas");
    fireEvent.blur(backlog);
    expect(backlog).toHaveValue("Ideas");

    await user.click(screen.getByLabelText("Delete Explore onboarding ideas"));
    expect(screen.queryByText("Explore onboarding ideas")).not.toBeInTheDocument();

    const source = screen.getByText("Write project brief").closest("article")!;
    fireEvent.dragStart(source, { dataTransfer: { setData: jest.fn(), effectAllowed: "" } });
    fireEvent.drop(screen.getByLabelText("Launch planning board").querySelectorAll("section")[4], { dataTransfer: { getData: () => "card-3" } });
    expect(screen.getByLabelText("Rename Complete column").parentElement?.parentElement).toHaveTextContent("Write project brief");
  });
});
