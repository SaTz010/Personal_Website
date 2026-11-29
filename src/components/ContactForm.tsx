import { useId, useRef, useState, type FormEvent } from "react";
import { Loader2, Send } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { contactTopics } from "@/data/contact";

const invitationMessages = new Map([
  ["valorant", "Hi Sanskar, I'd like to play VALORANT together!"],
  ["gym", "Hi Sanskar, I'd like to hit the gym together!"],
  ["sports", "Hi Sanskar, I'd like to watch a game together!"],
]);

const ContactForm = () => {
  const id = useId();
  const [searchParams] = useSearchParams();
  const initialMessage = invitationMessages.get(searchParams.get("invite") ?? "") ?? "";
  const sending = useRef(false);
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (sending.current || !form.reportValidity()) return;
    const data = Object.fromEntries(new FormData(form));
    sending.current = true;
    setStatus("sending");
    setError("");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await response.json();
      if (!response.ok || result.success !== true) {
        throw new Error(response.status === 429
          ? "Too many messages. Please wait a minute and try again."
          : "We couldn't confirm delivery. Please try again or email me directly.");
      }
      form.reset();
      setStatus("success");
    } catch (error) {
      setError(error instanceof Error && error.message.startsWith("Too many messages.")
        ? error.message : "We couldn't confirm delivery. Please try again or email me directly.");
      setStatus("error");
    } finally {
      sending.current = false;
    }
  }

  return (
    <form
      aria-labelledby={`${id}-heading`}
      aria-describedby={`${id}-delivery-note`}
      onSubmit={submit}
      aria-busy={status === "sending"}
      className="min-w-0 rounded-xl border border-border bg-foreground/[0.025] p-5 sm:p-8"
    >
      <h2 id={`${id}-heading`} className="font-serif text-2xl sm:text-3xl mb-3">Send a message</h2>
      <p className="text-base leading-relaxed text-muted-foreground mb-6">
        Have a question or an idea? Pick a topic and tell me a little about it.
      </p>

      <div id={`${id}-delivery-note`} className="mb-7 border-l-2 border-primary pl-4 text-sm leading-relaxed text-muted-foreground">
        <p>Your message goes straight to my inbox. You can also {" "}
          <a href="mailto:tiwarisanskar123@gmail.com" className="text-link-red-hover underline underline-offset-4">email me directly</a>.
        </p>
      </div>

      <div hidden aria-hidden="true">
        <label htmlFor={`${id}-website`}>Leave this field empty</label>
        <input id={`${id}-website`} name="website" type="text" tabIndex={-1} autoComplete="off" maxLength={200} />
      </div>

      <fieldset className="mb-6" disabled={status === "sending"}>
        <legend className="mb-3 text-sm font-medium">What would you like to talk about?</legend>
        <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-3">
          {contactTopics.map((topic) => (
            <div key={topic.value} className="relative min-w-0">
              <input id={`${id}-${topic.value}`} className="peer sr-only" type="radio" name="category" value={topic.value} defaultChecked={Boolean(initialMessage) && topic.value === "general"} required />
              <label
                htmlFor={`${id}-${topic.value}`}
                className="flex min-h-12 cursor-pointer items-center rounded-md border border-input px-3 py-3 text-sm leading-snug transition-colors hover:border-primary/50 peer-checked:border-primary peer-checked:bg-primary/10 peer-checked:text-link-red-hover peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary"
              >
                {topic.label}
              </label>
            </div>
          ))}
        </div>
      </fieldset>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-6">
        <div className="min-w-0">
          <label htmlFor={`${id}-name`} className="block text-sm font-medium mb-2">Your name</label>
          <Input id={`${id}-name`} name="name" disabled={status === "sending"} autoComplete="name" placeholder="Your name" required maxLength={100} className="h-12 bg-background text-base md:text-base" />
        </div>
        <div className="min-w-0">
          <label htmlFor={`${id}-email`} className="block text-sm font-medium mb-2">Your email</label>
          <Input id={`${id}-email`} name="email" type="email" disabled={status === "sending"} autoComplete="email" inputMode="email" placeholder="you@example.com" required maxLength={254} className="h-12 bg-background text-base md:text-base" />
        </div>
      </div>

      <div className="mb-6">
        <label htmlFor={`${id}-message`} className="block text-sm font-medium mb-2">Your message</label>
        <Textarea id={`${id}-message`} name="message" defaultValue={initialMessage} disabled={status === "sending"} placeholder="A little context, an idea, or a question…" required maxLength={5000} rows={5} className="resize-y bg-background text-base leading-relaxed" />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
        <Button type="submit" size="lg" disabled={status === "sending"} aria-describedby={`${id}-delivery-note`} className="min-h-12 text-base">
          {status === "sending" ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Send aria-hidden="true" />}
          {status === "sending" ? "Sending…" : "Send message"}
        </Button>
        <p className="text-sm text-muted-foreground">I'll reply to the email you provide.</p>
      </div>
      {status === "success" && <p role="status" className="mt-5 text-sm">Message sent. Thanks for getting in touch!</p>}
      {status === "error" && <p role="alert" className="mt-5 text-sm text-destructive">{error}</p>}
    </form>
  );
};

export default ContactForm;
