import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { Modal } from "./modal";

beforeEach(() => {
  HTMLDialogElement.prototype.showModal = vi.fn(function (
    this: HTMLDialogElement,
  ) {
    this.setAttribute("open", "");
  });

  HTMLDialogElement.prototype.close = vi.fn(function (this: HTMLDialogElement) {
    this.removeAttribute("open");
    this.dispatchEvent(new Event("close"));
  });
});

describe("Modal", () => {
  it("renders its children when open", () => {
    render(
      <Modal open onClose={vi.fn()}>
        <p>Modal content</p>
      </Modal>,
    );

    expect(screen.getByText("Modal content")).toBeInTheDocument();
  });

  it("displays the title", () => {
    render(
      <Modal open onClose={vi.fn()} title="Book details">
        Content
      </Modal>,
    );

    expect(
      screen.getByRole("heading", { name: "Book details" }),
    ).toBeInTheDocument();
  });

  it("displays the description", () => {
    render(
      <Modal open onClose={vi.fn()} description="More information">
        Content
      </Modal>,
    );

    expect(screen.getByText("More information")).toBeInTheDocument();
  });

  it("opens the native dialog when open is true", async () => {
    render(
      <Modal open onClose={vi.fn()}>
        Content
      </Modal>,
    );

    await waitFor(() => {
      expect(HTMLDialogElement.prototype.showModal).toHaveBeenCalled();
    });
  });

  it("closes the dialog when open becomes false", async () => {
    const { rerender } = render(
      <Modal open onClose={vi.fn()}>
        Content
      </Modal>,
    );

    await waitFor(() => {
      expect(HTMLDialogElement.prototype.showModal).toHaveBeenCalled();
    });

    rerender(
      <Modal open={false} onClose={vi.fn()}>
        Content
      </Modal>,
    );

    await waitFor(() => {
      expect(HTMLDialogElement.prototype.close).toHaveBeenCalled();
    });
  });

  it("calls onClose when the close button is clicked", () => {
    const onClose = vi.fn();

    render(
      <Modal open onClose={onClose} title="Test modal">
        Content
      </Modal>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Close modal" }));

    expect(onClose).toHaveBeenCalledOnce();
  });

  it("does not render the close button when disabled", () => {
    render(
      <Modal open onClose={vi.fn()} showCloseButton={false}>
        Content
      </Modal>,
    );

    expect(
      screen.queryByRole("button", { name: "Close modal" }),
    ).not.toBeInTheDocument();
  });

  it("calls onClose when Escape is pressed", () => {
    const onClose = vi.fn();

    render(
      <Modal open onClose={onClose}>
        Content
      </Modal>,
    );

    fireEvent(
      screen.getByRole("dialog"),
      new Event("cancel", { cancelable: true }),
    );

    expect(onClose).toHaveBeenCalledOnce();
  });

  it("supports custom classes", () => {
    render(
      <Modal open onClose={vi.fn()} className="custom-modal">
        Content
      </Modal>,
    );

    expect(screen.getByRole("dialog")).toHaveClass("custom-modal");
  });
});
