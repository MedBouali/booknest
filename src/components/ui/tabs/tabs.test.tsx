import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "./tabs";

describe("Tabs", () => {
  it("renders its triggers", () => {
    render(
      <Tabs defaultValue="books">
        <TabsList>
          <TabsTrigger value="books">Books</TabsTrigger>
          <TabsTrigger value="listings">Listings</TabsTrigger>
        </TabsList>
        <TabsContent value="books">Book content</TabsContent>
        <TabsContent value="listings">Listing content</TabsContent>
      </Tabs>,
    );

    expect(screen.getByRole("tab", { name: "Books" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Listings" })).toBeInTheDocument();
  });

  it("displays the default active tab content", () => {
    render(
      <Tabs defaultValue="books">
        <TabsList>
          <TabsTrigger value="books">Books</TabsTrigger>
          <TabsTrigger value="listings">Listings</TabsTrigger>
        </TabsList>
        <TabsContent value="books">Book content</TabsContent>
        <TabsContent value="listings">Listing content</TabsContent>
      </Tabs>,
    );

    expect(screen.getByText("Book content")).toBeInTheDocument();
    expect(screen.queryByText("Listing content")).not.toBeInTheDocument();
  });

  it("switches content when another tab is selected", async () => {
    const user = userEvent.setup();

    render(
      <Tabs defaultValue="books">
        <TabsList>
          <TabsTrigger value="books">Books</TabsTrigger>
          <TabsTrigger value="listings">Listings</TabsTrigger>
        </TabsList>
        <TabsContent value="books">Book content</TabsContent>
        <TabsContent value="listings">Listing content</TabsContent>
      </Tabs>,
    );

    await user.click(screen.getByRole("tab", { name: "Listings" }));

    expect(screen.getByText("Listing content")).toBeInTheDocument();
    expect(screen.queryByText("Book content")).not.toBeInTheDocument();
  });

  it("supports a controlled value", () => {
    render(
      <Tabs value="listings">
        <TabsList>
          <TabsTrigger value="books">Books</TabsTrigger>
          <TabsTrigger value="listings">Listings</TabsTrigger>
        </TabsList>
        <TabsContent value="books">Book content</TabsContent>
        <TabsContent value="listings">Listing content</TabsContent>
      </Tabs>,
    );

    expect(screen.getByRole("tab", { name: "Listings" })).toHaveAttribute(
      "data-state",
      "active",
    );
    expect(screen.getByText("Listing content")).toBeInTheDocument();
  });
});
