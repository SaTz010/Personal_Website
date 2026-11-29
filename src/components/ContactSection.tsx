import { motion } from "framer-motion";
import { Mail, Linkedin, Github, ArrowUpRight, MapPin } from "lucide-react";
import { useState, useEffect } from "react";
import ContactForm from "@/components/ContactForm";

const ContactSection = ({ showLabel = true }: { showLabel?: boolean }) => {
  const [currentTime, setCurrentTime] = useState("");

  useEffect(() => {
    const updateTime = () => {
      setCurrentTime(new Date().toLocaleTimeString("en-US", {
        timeZone: "Asia/Kathmandu",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      }));
    };
    updateTime();
    const interval = setInterval(updateTime, 60000);
    return () => clearInterval(interval);
  }, []);

  const contacts = [
    { icon: Mail, text: "tiwarisanskar123@gmail.com", href: "mailto:tiwarisanskar123@gmail.com", external: false },
    { icon: Linkedin, text: "LinkedIn", href: "https://www.linkedin.com/in/sanskar-tiwari10/", external: true },
    { icon: Github, text: "GitHub", href: "https://github.com/SaTz010", external: true },
  ];

  return (
    <section id="contact" aria-label="Contact Sanskar" className="section-container max-w-6xl">
      {showLabel && <p className="section-header">connect</p>}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] gap-10 sm:gap-12 lg:gap-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="min-w-0"
        >
          <h2 className="font-serif text-2xl sm:text-3xl mb-4">Get in touch</h2>
          <p className="text-base text-muted-foreground leading-relaxed mb-6">
            Research, something you’re building, or a new opportunity — I’d love to hear about it.
          </p>
          <div className="flex flex-col gap-2">
            {contacts.map(({ icon: Icon, ...contact }) => (
              <a
                key={contact.text}
                href={contact.href}
                target={contact.external ? "_blank" : undefined}
                rel={contact.external ? "noopener noreferrer" : undefined}
                className="flex items-center gap-3 py-3 group border-b border-border"
              >
                <Icon className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />
                <span className="min-w-0 break-words text-base text-muted-foreground group-hover:text-primary transition-colors duration-200">{contact.text}</span>
                {contact.external && <ArrowUpRight className="w-4 h-4 shrink-0 text-primary ml-auto" aria-hidden="true" />}
              </a>
            ))}
          </div>
          <div className="mt-9 sm:mt-12">
            <h2 className="font-serif text-2xl mb-4">Based in Kathmandu</h2>
            <p className="flex items-center gap-3 text-base text-muted-foreground">
              <MapPin className="w-5 h-5 text-primary shrink-0" aria-hidden="true" /> Kathmandu, Nepal
            </p>
            <p className="text-sm text-muted-foreground mt-3 pl-8">{currentTime} local time</p>
          </div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.5, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="min-w-0 order-first lg:order-last"
        >
          <ContactForm />
        </motion.div>
      </div>
    </section>
  );
};

export default ContactSection;
