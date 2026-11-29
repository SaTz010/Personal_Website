import { motion } from "framer-motion";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import ContactSection from "@/components/ContactSection";

const Connect = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main id="main-content" tabIndex={-1} className="min-h-screen pt-32 sm:pt-40 pb-4 sm:pb-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-8">
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="heading-display text-4xl sm:text-5xl md:text-6xl lg:text-7xl mb-6"
          >
            Let's Connect
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-3xl font-serif text-lg sm:text-xl md:text-2xl text-muted-foreground leading-relaxed"
          >
            For engineering opportunities, web or mobile projects, product collaboration, or Nepali-language research, send me a short introduction.
          </motion.p>
        </div>
        <ContactSection showLabel={false} />
      </main>
      <Footer />
    </div>
  );
};

export default Connect;
