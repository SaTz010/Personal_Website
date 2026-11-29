import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import ContactForm from "@/components/ContactForm";
import { MemoryRouter } from "react-router-dom";

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

function fill() {
  fireEvent.click(screen.getByRole("radio", { name: "Research & feedback" }));
  fireEvent.change(screen.getByLabelText("Your name"), { target: { value: "A visitor" } });
  fireEvent.change(screen.getByLabelText("Your email"), { target: { value: "visitor@example.com" } });
  fireEvent.change(screen.getByLabelText("Your message"), { target: { value: "A question about your ASR study." } });
  return screen.getByRole("form", { name: "Send a message" }) as HTMLFormElement;
}

describe("contact form", () => {
  it("requires a topic, name, valid reply email and message", () => {
    render(<ContactForm />, { wrapper: MemoryRouter });
    const form = screen.getByRole("form") as HTMLFormElement;
    expect(form.checkValidity()).toBe(false);
    fill();
    expect(form.checkValidity()).toBe(true);
    fireEvent.change(screen.getByLabelText("Your email"), { target: { value: "not-an-email" } });
    expect(form.checkValidity()).toBe(false);
  });

  it("keeps categories mutually exclusive", () => {
    render(<ContactForm />, { wrapper: MemoryRouter });
    fireEvent.click(screen.getByRole("radio", { name: "Research & feedback" }));
    fireEvent.click(screen.getByRole("radio", { name: "Project collaboration" }));
    expect(screen.getByRole("radio", { name: "Project collaboration" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "Research & feedback" })).not.toBeChecked();
    expect(screen.getAllByRole("radio")).toHaveLength(4);
  });

  it("waits for confirmed success, prevents duplicate sends, then clears the draft", async () => {
    let resolve!: (value: Response) => void;
    const fetchMock = vi.fn<typeof fetch>(() => new Promise<Response>((done) => { resolve = done; }));
    vi.stubGlobal("fetch", fetchMock);
    render(<ContactForm />, { wrapper: MemoryRouter });
    const form = fill();
    fireEvent.submit(form);
    expect(screen.getByRole("button", { name: "Sending…" })).toBeDisabled();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    fireEvent.submit(form);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(JSON.parse(fetchMock.mock.calls[0][1]!.body as string)).toEqual({
      category: "research", name: "A visitor", email: "visitor@example.com",
      message: "A question about your ASR study.", website: "",
    });
    resolve({ ok: true, json: async () => ({ success: true }) } as Response);
    expect(await screen.findByRole("status")).toHaveTextContent("Message sent.");
    expect(screen.getByLabelText("Your message")).toHaveValue("");
    expect(screen.getByRole("button", { name: "Send message" })).toBeEnabled();
  });

  it.each(["network", "provider", "invalid-success", "rate-limit"])("preserves the draft on %s failure", async (failure) => {
    const fetchMock = failure === "network" ? vi.fn().mockRejectedValue(new Error("offline"))
      : vi.fn().mockResolvedValue({
        ok: failure === "invalid-success", status: failure === "rate-limit" ? 429 : 502,
        json: async () => ({}),
      });
    vi.stubGlobal("fetch", fetchMock);
    render(<ContactForm />, { wrapper: MemoryRouter });
    fireEvent.submit(fill());
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent(failure === "rate-limit" ? "wait a minute" : "couldn't confirm delivery"));
    expect(screen.getByLabelText("Your message")).toHaveValue("A question about your ASR study.");
    expect(screen.getByRole("link", { name: "email me directly" })).toHaveAttribute("href", "mailto:tiwarisanskar123@gmail.com");
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Send message" })).toBeEnabled();
  });
});
