import { useId } from "react";
import { Mail, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const topics = [
  { value: "research", label: "Research & feedback" },
  { value: "project", label: "Project collaboration" },
  { value: "opportunity", label: "Work opportunity" },
  { value: "general", label: "Something else" },
];

const ContactForm = () => {
  const id = useId();

  // shortcut: Keep submission blocked until a server-side email endpoint is connected.
  return (
    <form
      aria-labelledby={`${id}-heading`}
      aria-describedby={`${id}-delivery-note`}
      onSubmit={(event) => event.preventDefault()}
      className="min-w-0 rounded-xl border border-border bg-foreground/[0.025] p-5 sm:p-8"
    >
      <h2 id={`${id}-heading`} className="font-serif text-2xl sm:text-3xl mb-3">Send a message</h2>
      <p className="text-base leading-relaxed text-muted-foreground mb-6">
        Have a question or an idea? Pick a topic and tell me a little about it.
      </p>

      <div id={`${id}-delivery-note`} className="mb-7 border-l-2 border-primary pl-4 text-sm leading-relaxed text-muted-foreground">
        <p className="font-medium text-foreground">Direct messaging is coming soon.</p>
        <p>This form can’t send messages yet. For now, {" "}
          <a href="mailto:tiwarisanskar123@gmail.com" className="text-link-red-hover underline underline-offset-4">email me directly</a>.
        </p>
      </div>

      <fieldset className="mb-6">
        <legend className="mb-3 text-sm font-medium">What would you like to talk about?</legend>
        <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-3">
          {topics.map((topic) => (
            <div key={topic.value} className="relative min-w-0">
              <input id={`${id}-${topic.value}`} className="peer sr-only" type="radio" name="category" value={topic.value} required />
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
          <Input id={`${id}-name`} name="name" autoComplete="name" placeholder="Your name" required maxLength={100} className="h-12 bg-background text-base md:text-base" />
        </div>
        <div className="min-w-0">
          <label htmlFor={`${id}-email`} className="block text-sm font-medium mb-2">Your email</label>
          <Input id={`${id}-email`} name="email" type="email" autoComplete="email" inputMode="email" placeholder="you@example.com" required maxLength={254} className="h-12 bg-background text-base md:text-base" />
        </div>
      </div>

      <div className="mb-6">
        <label htmlFor={`${id}-message`} className="block text-sm font-medium mb-2">Your message</label>
        <Textarea id={`${id}-message`} name="message" placeholder="A little context, an idea, or a question…" required maxLength={5000} rows={5} className="resize-y bg-background text-base leading-relaxed" />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
        <Button type="submit" size="lg" disabled aria-describedby={`${id}-delivery-note`} className="min-h-12 text-base">
          <Send aria-hidden="true" /> Send message
        </Button>
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <Mail className="h-4 w-4 shrink-0" aria-hidden="true" /> Sending will be available soon.
        </p>
      </div>
    </form>
  );
};

export default ContactForm;
