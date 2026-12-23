import { useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ExternalLink,
  FileEdit,
  LayoutDashboard,
  Radar,
  Scale,
  ShieldCheck,
} from 'lucide-react';
import {
  CORE_PRINCIPLES,
  ETHICS_PRINCIPLES,
  EXTERNAL_PLATFORMS,
  FAQS,
  PROCESS_STEPS,
  SERVICES,
} from '../data/osintData';
import type { ServiceItem } from '../types';
import { ProcessIcon, ServiceIcon } from './IconGlyph';
import { RadarPanel } from './RadarPanel';

interface HomepageProps {
  localWorkspaceCount: number;
  onOpenDashboard: () => void;
  onSelectService: (service: ServiceItem) => void;
  onOpenIntake: () => void;
  onScrollToSection: (sectionId: string) => void;
}

export function Homepage({
  localWorkspaceCount,
  onOpenDashboard,
  onSelectService,
  onOpenIntake,
  onScrollToSection,
}: HomepageProps) {
  const [openFaqId, setOpenFaqId] = useState<string>(FAQS[0].id);

  const toggleFaq = (id: string) => {
    setOpenFaqId((prev) => (prev === id ? '' : id));
  };

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section id="home" className="relative overflow-hidden border-b border-outline network-grid-bg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 flex flex-col gap-6">
            <p className="font-mono text-[12px] tracking-[0.4px] text-cyan-accent font-medium">
              Abhijit Das · Global Cyber Security &amp; OSINT
            </p>

            <h1 className="font-display text-[34px] leading-[40px] lg:text-[50px] lg:leading-[58px] tracking-[-0.75px] font-bold text-on-surface text-balance">
              Lawful Open-Source Intelligence &amp; Evidence-Based Research
            </h1>

            <p className="font-body text-[17px] lg:text-[18px] leading-[28px] text-on-surface-variant max-w-2xl">
              Backed by 7+ years of experience, Abhijit Das conducts lawful, evidence-based,
              public-source research for background checks, scam tracing, identity corroboration,
              and footprint audits—with clear sourcing and explicit limitations.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <button
                type="button"
                onClick={onOpenIntake}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-cyan-accent text-on-cyan-accent font-label text-[14px] font-semibold hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent transition-opacity whitespace-nowrap shrink-0"
              >
                <FileEdit className="w-4 h-4" aria-hidden="true" />
                <span>Open Local Brief Builder</span>
              </button>

              <button
                type="button"
                onClick={onOpenDashboard}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-surface-container border border-outline text-on-surface font-label text-[14px] font-semibold hover:border-cyan-accent/60 hover:text-cyan-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent transition-colors whitespace-nowrap shrink-0"
              >
                <LayoutDashboard className="w-4 h-4" aria-hidden="true" />
                <span>Open Local Dashboard</span>
              </button>

              <a
                href={EXTERNAL_PLATFORMS[0].url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-3 font-label text-[14px] font-semibold text-cyan-accent hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent rounded transition-opacity whitespace-nowrap shrink-0"
              >
                <span>Fiverr</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>

              <a
                href={EXTERNAL_PLATFORMS[1].url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-3 font-label text-[14px] font-semibold text-cyan-accent hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent rounded transition-opacity whitespace-nowrap shrink-0"
              >
                <span>Upwork</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <RadarPanel onInspectService={onSelectService} />
          </div>
        </div>
      </section>

      {/* Practice Foundations Strip (Truthful Overview Only) */}
      <section className="border-b border-outline bg-surface-container/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 md:grid-cols-3 gap-8">
          {CORE_PRINCIPLES.map((item) => (
            <div key={item.label} className="flex flex-col gap-1.5">
              <span className="font-mono text-[11px] text-on-surface-variant">{item.label}</span>
              <span className="font-headline text-[26px] lg:text-[28px] leading-[1.2] font-bold text-cyan-accent">
                {item.value}
              </span>
              <p className="font-body text-[14px] leading-[21px] text-on-surface-variant">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Services Section (5 Services) */}
      <section id="services" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-12 flex flex-col gap-3">
            <h2 className="font-headline text-[28px] lg:text-[36px] leading-[1.2] tracking-[-0.5px] font-bold text-on-surface text-balance">
              Core OSINT &amp; Research Services
            </h2>
            <p className="font-body text-[17px] lg:text-[18px] leading-[28px] text-on-surface-variant">
              Select any service to review lawful scope, typical public sources, general deliverable
              format, and what details to provide.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {SERVICES.map((service) => (
              <article
                key={service.id}
                className="group h-full p-6 rounded-md bg-surface-container/80 border border-outline hover:border-cyan-accent/50 transition-colors flex flex-col justify-between gap-5"
              >
                <div className="flex flex-col gap-4">
                  <div className="flex flex-col gap-3">
                    <div className="w-11 h-11 rounded bg-cyan-container/60 border border-cyan-accent/30 flex items-center justify-center text-cyan-accent">
                      <ServiceIcon name={service.iconName} className="w-[22px] h-[22px]" />
                    </div>
                    <h3 className="font-title text-[20px] leading-[28px] font-semibold text-on-surface">
                      {service.title}
                    </h3>
                  </div>
                  <p className="font-body text-[15px] leading-[24px] text-on-surface-variant">
                    {service.shortDescription}
                  </p>
                </div>

                <div className="pt-3 border-t border-outline/70">
                  <button
                    type="button"
                    onClick={() => onSelectService(service)}
                    aria-label={`View lawful scope and details for ${service.title}`}
                    className="inline-flex items-center gap-1.5 font-label text-[14px] font-semibold text-cyan-accent hover:opacity-80 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent rounded"
                  >
                    <span>Scope &amp; sources</span>
                    <ArrowRight
                      className="w-4 h-4 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </article>
            ))}

            {/* 6th Grid Card: Direct Brief Builder Action Card */}
            <article className="h-full p-6 rounded-md bg-surface border border-cyan-accent/35 flex flex-col justify-between gap-5">
              <div className="flex flex-col gap-3">
                <div className="w-11 h-11 rounded bg-electric-blue-container/60 border border-electric-blue/40 flex items-center justify-center text-cyan-accent">
                  <FileEdit className="w-[22px] h-[22px]" aria-hidden="true" />
                </div>
                <h3 className="font-title text-[20px] leading-[28px] font-semibold text-on-surface">
                  Prepare an Investigation Brief
                </h3>
                <p className="font-body text-[15px] leading-[24px] text-on-surface-variant">
                  Draft a structured brief locally in your browser, copy or download it, and
                  continue on Fiverr, Upwork, or Linktree.
                </p>
              </div>
              <div className="pt-3 border-t border-outline/70">
                <button
                  type="button"
                  onClick={onOpenIntake}
                  className="inline-flex items-center gap-1.5 font-label text-[14px] font-semibold text-cyan-accent hover:opacity-80 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent rounded"
                >
                  <span>Launch Brief Builder</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* Process Section (4 Steps) */}
      <section id="process" className="py-20 border-t border-outline bg-surface-container/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-12 flex flex-col gap-3">
            <h2 className="font-headline text-[28px] lg:text-[36px] leading-[1.2] tracking-[-0.5px] font-bold text-on-surface">
              Research Process
            </h2>
            <p className="font-body text-[17px] lg:text-[18px] leading-[28px] text-on-surface-variant">
              Every engagement follows a transparent four-stage workflow from lawful-purpose review
              to an evidence-linked report.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {PROCESS_STEPS.map((step) => (
              <div
                key={step.stepNumber}
                className="p-6 rounded-md bg-surface-container border border-outline flex flex-col gap-3"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[13px] font-medium text-cyan-accent tabular-nums">
                    {step.stepNumber}
                  </span>
                  <ProcessIcon name={step.iconName} className="w-5 h-5 text-cyan-accent" />
                </div>
                <h3 className="font-title text-[16px] leading-[24px] font-semibold text-on-surface">
                  {step.title}
                </h3>
                <p className="font-body text-[13px] leading-[20px] text-on-surface-variant">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Ethics & Limits Section */}
      <section id="ethics" className="py-20 border-t border-outline">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="rounded-lg bg-surface-container/90 border border-cyan-accent/30 p-6 sm:p-8 lg:p-10 flex flex-col gap-8">
            <div className="max-w-3xl flex flex-col gap-3">
              <div className="flex items-center gap-2.5 text-cyan-accent">
                <Scale className="w-6 h-6 shrink-0" aria-hidden="true" />
                <h2 className="font-headline text-[24px] lg:text-[28px] leading-[1.25] font-bold text-on-surface">
                  Ethics, Boundaries &amp; Research Limitations
                </h2>
              </div>
              <p className="font-body text-[15px] leading-[24px] text-on-surface-variant">
                Open-source intelligence is defined by strict legal and ethical boundaries. Public
                records provide observable context, not guaranteed outcomes.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {ETHICS_PRINCIPLES.map((item) => (
                <div
                  key={item.title}
                  className="p-5 rounded-md bg-surface border border-outline flex flex-col gap-2"
                >
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-cyan-accent shrink-0" aria-hidden="true" />
                    <h3 className="font-title text-[15px] font-semibold text-on-surface">
                      {item.title}
                    </h3>
                  </div>
                  <p className="font-body text-[13px] leading-[20px] text-on-surface-variant">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="py-20 border-t border-outline bg-surface-container/30">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="mb-10 flex flex-col gap-2">
            <h2 className="font-headline text-[28px] lg:text-[36px] leading-[1.2] tracking-[-0.5px] font-bold text-on-surface">
              Frequently Asked Questions
            </h2>
            <p className="font-body text-[15px] leading-[24px] text-on-surface-variant">
              Scope, lawful boundaries, and how to connect through verified platforms.
            </p>
          </div>

          <div className="flex flex-col gap-4">
            {FAQS.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div
                  key={faq.id}
                  className="rounded-md bg-surface-container border border-outline overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => toggleFaq(faq.id)}
                    className="w-full p-5 flex items-center justify-between gap-4 text-left font-title text-[16px] font-semibold text-on-surface hover:text-cyan-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cyan-accent"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      className={`w-5 h-5 text-cyan-accent shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-5">
                      <p className="font-body text-[15px] leading-[24px] text-on-surface-variant">
                        {faq.answer}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Contact / Start Section */}
      <section id="contact" className="py-20 border-t border-outline bg-surface-container">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 flex flex-col items-center text-center gap-6">
          <h2 className="font-headline text-[28px] lg:text-[36px] leading-[1.2] tracking-[-0.5px] font-bold text-on-surface text-balance">
            Contact &amp; Start an Inquiry
          </h2>
          <p className="font-body text-[17px] lg:text-[18px] leading-[28px] text-on-surface-variant max-w-2xl">
            Prepare your scope using the local brief builder, then reach Abhijit Das directly via
            Fiverr, Upwork, or Linktree.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full pt-2 text-left">
            {EXTERNAL_PLATFORMS.map((platform) => (
              <a
                key={platform.id}
                href={platform.url}
                target="_blank"
                rel="noopener noreferrer"
                className="p-5 rounded-md bg-surface border border-outline hover:border-cyan-accent/60 transition-colors flex flex-col justify-between gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-title text-[17px] font-semibold text-on-surface">
                      {platform.label}
                    </span>
                    <ExternalLink className="w-4 h-4 text-cyan-accent shrink-0" aria-hidden="true" />
                  </div>
                  <p className="font-body text-[13px] leading-[20px] text-on-surface-variant mt-1.5">
                    {platform.description}
                  </p>
                </div>
                <span className="font-label text-[13px] font-semibold text-cyan-accent">
                  Continue on {platform.label}
                </span>
              </a>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <button
              type="button"
              onClick={onOpenIntake}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-cyan-accent text-on-cyan-accent font-label text-[14px] font-semibold hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent transition-opacity whitespace-nowrap"
            >
              <FileEdit className="w-4 h-4" aria-hidden="true" />
              <span>Open Local Brief Builder</span>
            </button>

            <button
              type="button"
              onClick={onOpenDashboard}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-surface border border-outline text-on-surface font-label text-[14px] font-semibold hover:border-cyan-accent/60 hover:text-cyan-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent transition-colors whitespace-nowrap"
            >
              <LayoutDashboard className="w-4 h-4" aria-hidden="true" />
              <span>
                Local Workspace ({localWorkspaceCount}{' '}
                {localWorkspaceCount === 1 ? 'record' : 'records'})
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-outline bg-surface py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2.5">
              <Radar className="w-5 h-5 text-cyan-accent shrink-0" aria-hidden="true" />
              <span className="font-headline text-[16px] font-semibold text-on-surface">
                Abhijit Das | Global Cyber Security &amp; OSINT
              </span>
            </div>
            <p className="font-body text-[13px] text-on-surface-variant">
              7+ years of experience · Lawful, public-source research only
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <button
              type="button"
              onClick={() => onScrollToSection('home')}
              className="font-label text-[14px] font-semibold text-on-surface-variant hover:text-cyan-accent transition-colors whitespace-nowrap"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => onScrollToSection('services')}
              className="font-label text-[14px] font-semibold text-on-surface-variant hover:text-cyan-accent transition-colors whitespace-nowrap"
            >
              Services
            </button>
            <button
              type="button"
              onClick={() => onScrollToSection('process')}
              className="font-label text-[14px] font-semibold text-on-surface-variant hover:text-cyan-accent transition-colors whitespace-nowrap"
            >
              Process
            </button>
            <button
              type="button"
              onClick={() => onScrollToSection('ethics')}
              className="font-label text-[14px] font-semibold text-on-surface-variant hover:text-cyan-accent transition-colors whitespace-nowrap"
            >
              Ethics &amp; Limits
            </button>
            <button
              type="button"
              onClick={onOpenDashboard}
              className="font-label text-[14px] font-semibold text-on-surface-variant hover:text-cyan-accent transition-colors whitespace-nowrap"
            >
              Dashboard
            </button>
            {EXTERNAL_PLATFORMS.map((platform) => (
              <a
                key={platform.id}
                href={platform.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-label text-[14px] font-semibold text-cyan-accent hover:opacity-80 transition-opacity whitespace-nowrap"
              >
                <span>{platform.label}</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            ))}
          </div>

          <p className="font-mono text-[12px] text-on-surface-variant">
            © 2026 Abhijit Das.
          </p>
        </div>
      </footer>
    </div>
  );
}
