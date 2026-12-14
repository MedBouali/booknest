import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Avatar, AvatarFallback, AvatarImage } from "./avatar";

describe("Avatar", () => {
  it("renders the fallback content", () => {
    render(
      <Avatar>
        <AvatarFallback>JD</AvatarFallback>
      </Avatar>,
    );

    expect(screen.getByText("JD")).toBeInTheDocument();
  });

  it("renders an image with the provided source", () => {
    render(
      <Avatar>
        <AvatarImage src="/avatar.png" alt="John Doe" />
        <AvatarFallback>JD</AvatarFallback>
      </Avatar>,
    );

    expect(screen.getByRole("img", { name: "John Doe" })).toHaveAttribute(
      "src",
      "/avatar.png",
    );
  });

  it("supports custom avatar sizing", () => {
    render(
      <Avatar className="h-14 w-14">
        <AvatarFallback>JD</AvatarFallback>
      </Avatar>,
    );

    expect(screen.getByText("JD").parentElement).toHaveClass("h-14", "w-14");
  });

  it("supports custom fallback classes", () => {
    render(
      <Avatar>
        <AvatarFallback className="custom-fallback">JD</AvatarFallback>
      </Avatar>,
    );

    expect(screen.getByText("JD")).toHaveClass("custom-fallback");
  });
});
