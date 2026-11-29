import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import ContactForm from "@/components/ContactForm";

afterEach(cleanup);

describe("contact form preview", () => {
  it("requires a topic, name, valid reply email, and message", () => {
    render(<ContactForm />);
    const form = screen.getByRole("form", { name: "Send a message" }) as HTMLFormElement;
    expect(form.checkValidity()).toBe(false);
    fireEvent.click(screen.getByRole("radio", { name: "Research & feedback" }));
    fireEvent.change(screen.getByLabelText("Your name"), { target: { value: "A visitor" } });
    fireEvent.change(screen.getByLabelText("Your email"), { target: { value: "not-an-email" } });
    fireEvent.change(screen.getByLabelText("Your message"), { target: { value: "I have a question about your ASR study." } });
    expect(form.checkValidity()).toBe(false);
    fireEvent.change(screen.getByLabelText("Your email"), { target: { value: "visitor@example.com" } });
    expect(form.checkValidity()).toBe(true);
    expect(Object.fromEntries(new FormData(form))).toEqual({
      category: "research", name: "A visitor", email: "visitor@example.com", message: "I have a question about your ASR study.",
    });
  });

  it("keeps categories mutually exclusive", () => {
    render(<ContactForm />);
    const research = screen.getByRole("radio", { name: "Research & feedback" });
    const project = screen.getByRole("radio", { name: "Project collaboration" });
    fireEvent.click(research);
    fireEvent.click(project);
    expect(project).toBeChecked();
    expect(research).not.toBeChecked();
    expect(screen.getAllByRole("radio")).toHaveLength(4);
  });

  it("clearly blocks delivery before email integration and preserves the message", () => {
    render(<ContactForm />);
    const form = screen.getByRole("form", { name: "Send a message" });
    const message = screen.getByLabelText("Your message");
    fireEvent.change(message, { target: { value: "Please keep this draft." } });
    expect(screen.getByRole("button", { name: "Send message" })).toBeDisabled();
    expect(screen.getByText("Direct messaging is coming soon.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "email me directly" })).toHaveAttribute("href", "mailto:tiwarisanskar123@gmail.com");
    expect(fireEvent.submit(form)).toBe(false);
    expect(message).toHaveValue("Please keep this draft.");
    expect(form).not.toHaveAttribute("action");
  });
});
