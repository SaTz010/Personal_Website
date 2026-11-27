import { Link } from "react-router-dom";
import { researchPaper } from "@/data/research";

const ResearchSection = () => (
  <section id="research" aria-labelledby="research-heading" className="max-w-6xl mx-auto px-4 sm:px-6 md:px-8 pb-12 sm:pb-16">
    <div className="grid gap-8 rounded border border-primary/25 bg-secondary/40 p-6 sm:p-10 lg:grid-cols-[minmax(0,1fr)_13rem] lg:items-center lg:gap-12">
      <div className="min-w-0">
        <p className="text-sm font-medium text-primary mb-4">Independent research · Working report</p>
        <h2 id="research-heading" className="font-serif text-2xl sm:text-4xl leading-tight mb-5">{researchPaper.title}</h2>
        <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-2xl">{researchPaper.summary}</p>
        <dl className="grid grid-cols-3 gap-3 border-y border-border py-5 my-6">
          {researchPaper.stats.map((stat) => (
            <div key={stat.label}>
              <dt className="text-sm text-muted-foreground min-h-10 sm:min-h-0">{stat.label}</dt>
              <dd className="font-serif text-xl sm:text-3xl text-foreground mt-1">{stat.value}</dd>
            </div>
          ))}
        </dl>
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <a href={researchPaper.href} download={researchPaper.filename} className="inline-flex items-center justify-center min-h-12 rounded bg-primary px-5 py-3 font-medium text-primary-foreground hover:bg-link-red-hover transition-colors">Download research paper</a>
          <Link to={`/${researchPaper.slug}`} className="inline-flex items-center justify-center min-h-12 rounded border border-primary px-5 py-3 font-medium text-primary hover:bg-secondary transition-colors">Read research overview</Link>
        </div>
        <p className="text-sm text-muted-foreground mt-4">PDF · {researchPaper.pages} pages · {researchPaper.size} · {researchPaper.version} · {researchPaper.date}</p>
        <p className="text-sm text-muted-foreground mt-3">Shared independently for discussion and feedback. Not peer reviewed.</p>
      </div>
      <img src={researchPaper.cover} alt="Cover of Sanskar Ananta Tiwari's independent research report, version 0.6" width="869" height="1228" loading="lazy" className="hidden lg:block w-full rounded border border-border shadow-lg" />
    </div>
  </section>
);

export default ResearchSection;
