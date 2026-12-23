import { useEffect } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  FileText,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { ServiceItem } from '../types';
import { ServiceIcon } from './IconGlyph';

interface ServiceDetailModalProps {
  service: ServiceItem | null;
  onClose: () => void;
  onStartBrief: (service: ServiceItem) => void;
}

export function ServiceDetailModal({
  service,
  onClose,
  onStartBrief,
}: ServiceDetailModalProps) {
  useEffect(() => {
    if (!service) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [service, onClose]);

  if (!service) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="service-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-lg bg-surface-container border border-outline p-6 lg:p-8 flex flex-col gap-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-outline pb-5">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded bg-cyan-container/60 border border-cyan-accent/30 flex items-center justify-center text-cyan-accent shrink-0">
              <ServiceIcon name={service.iconName} className="w-6 h-6" />
            </div>
            <div>
              <h2
                id="service-modal-title"
                className="font-headline text-[22px] lg:text-[24px] font-bold text-on-surface"
              >
                {service.title}
              </h2>
              <p className="font-mono text-[12px] text-cyan-accent mt-1">
                Lawful Public-Source Research
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close service details"
            className="w-10 h-10 rounded border border-outline flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:border-cyan-accent/50 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Lawful Scope */}
        <div className="flex flex-col gap-2">
          <h3 className="font-title text-[14px] font-semibold text-on-surface flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-cyan-accent shrink-0" aria-hidden="true" />
            <span>Lawful Scope</span>
          </h3>
          <p className="font-body text-[14px] leading-[22px] text-on-surface-variant">
            {service.lawfulScope}
          </p>
        </div>

        {/* Typical Public Sources & Client Inputs */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="flex flex-col gap-3">
            <h3 className="font-title text-[14px] font-semibold text-on-surface">
              Typical Public Sources
            </h3>
            <ul className="flex flex-col gap-2.5">
              {service.typicalPublicSources.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-[13px] leading-[20px] text-on-surface-variant"
                >
                  <CheckCircle2
                    className="w-4 h-4 text-cyan-accent shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="font-title text-[14px] font-semibold text-on-surface flex items-center gap-2">
              <ClipboardList className="w-4 h-4 text-cyan-accent shrink-0" aria-hidden="true" />
              <span>Information to Provide</span>
            </h3>
            <ul className="flex flex-col gap-2.5">
              {service.clientInputs.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-[13px] leading-[20px] text-on-surface-variant"
                >
                  <span className="text-cyan-accent font-mono text-[12px] mt-0.5" aria-hidden="true">
                    •
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Deliverable Format */}
        <div className="p-4 rounded bg-surface border border-outline flex flex-col gap-1.5">
          <h3 className="font-title text-[13px] font-semibold text-on-surface flex items-center gap-2">
            <FileText className="w-4 h-4 text-cyan-accent shrink-0" aria-hidden="true" />
            <span>General Deliverable Format</span>
          </h3>
          <p className="font-body text-[13px] leading-[20px] text-on-surface-variant">
            {service.deliverableFormat}
          </p>
        </div>

        {/* Limitations */}
        <div className="p-4 rounded bg-surface border border-warning/30 flex items-start gap-3">
          <AlertTriangle className="w-4 h-4 text-warning shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="font-title text-[13px] font-semibold text-on-surface">
              Limitations &amp; Verification Notice
            </p>
            <p className="font-body text-[13px] leading-[20px] text-on-surface-variant mt-1">
              {service.limitationsNote}
            </p>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-outline">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded border border-outline text-[14px] font-semibold text-on-surface-variant hover:text-on-surface transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => onStartBrief(service)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-cyan-accent text-on-cyan-accent text-[14px] font-semibold hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent"
          >
            <span>Draft {service.title} Brief</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
