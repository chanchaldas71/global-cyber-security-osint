import { useEffect, useState, type FormEvent } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  FileEdit,
  ShieldCheck,
  X,
} from 'lucide-react';
import { EXTERNAL_PLATFORMS, SERVICES, WORKSPACE_REGIONS } from '../data/osintData';
import type { ContactPlatformId, ServiceId } from '../types';

interface IntakeModalProps {
  isOpen: boolean;
  defaultServiceId?: ServiceId;
  onClose: () => void;
}

interface FormErrors {
  objective?: string;
  identifiers?: string;
  lawfulConfirmed?: string;
}

export function IntakeModal({
  isOpen,
  defaultServiceId = 'background-check',
  onClose,
}: IntakeModalProps) {
  const [serviceId, setServiceId] = useState<ServiceId>(defaultServiceId);
  const [objective, setObjective] = useState('');
  const [identifiers, setIdentifiers] = useState('');
  const [region, setRegion] = useState('');
  const [preferredPlatform, setPreferredPlatform] = useState<ContactPlatformId>('fiverr');
  const [notes, setNotes] = useState('');
  const [lawfulConfirmed, setLawfulConfirmed] = useState(false);

  const [errors, setErrors] = useState<FormErrors>({});
  const [generatedBrief, setGeneratedBrief] = useState<{
    textSummary: string;
    jsonPayload: Record<string, string | boolean | null>;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setServiceId(defaultServiceId);
      setErrors({});
      setCopied(false);
    }
  }, [isOpen, defaultServiceId]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const selectedService = SERVICES.find((s) => s.id === serviceId) ?? SERVICES[0];

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const nextErrors: FormErrors = {};

    if (objective.trim().length < 10) {
      nextErrors.objective = 'Please describe your research objective (at least 10 characters).';
    }
    if (!identifiers.trim()) {
      nextErrors.identifiers =
        'Please provide at least one public identifier or URL you want reviewed.';
    }
    if (!lawfulConfirmed) {
      nextErrors.lawfulConfirmed =
        'Please confirm your request has a lawful purpose and seeks public-source research only.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const platformObj =
      EXTERNAL_PLATFORMS.find((p) => p.id === preferredPlatform) ?? EXTERNAL_PLATFORMS[0];
    const createdTimestamp = new Date().toISOString();

    const textLines = [
      'ABHIJIT DAS — OSINT INVESTIGATION BRIEF (LOCAL DRAFT)',
      `Generated locally: ${createdTimestamp}`,
      '------------------------------------------------------------',
      `Service Requested: ${selectedService.title}`,
      `Preferred Contact Platform: ${platformObj.label} (${platformObj.url})`,
      `Region (Optional): ${region.trim() || 'Not specified'}`,
      '',
      'Research Objective:',
      objective.trim(),
      '',
      'Identifiers / URLs Provided:',
      identifiers.trim(),
      '',
      ...(notes.trim() ? ['Additional Notes:', notes.trim(), ''] : []),
      'Lawful-Purpose Confirmation:',
      'Confirmed — Request is for a lawful purpose and limited to ethical, public-source research.',
    ];

    const jsonPayload = {
      type: 'local-osint-brief',
      generatedAt: createdTimestamp,
      service: selectedService.title,
      preferredPlatform: platformObj.label,
      region: region.trim() || null,
      objective: objective.trim(),
      identifiers: identifiers.trim(),
      notes: notes.trim() || null,
      lawfulPurposeConfirmed: true,
    };

    setGeneratedBrief({
      textSummary: textLines.join('\n'),
      jsonPayload,
    });
    setCopied(false);
  };

  const handleCopy = async () => {
    if (!generatedBrief) return;
    try {
      await navigator.clipboard.writeText(generatedBrief.textSummary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback selection copy not required in modern browsers, fail silently
    }
  };

  const handleDownload = (format: 'txt' | 'json') => {
    if (!generatedBrief) return;
    const content =
      format === 'txt'
        ? generatedBrief.textSummary
        : JSON.stringify(generatedBrief.jsonPayload, null, 2);
    const mime = format === 'txt' ? 'text/plain;charset=utf-8' : 'application/json';
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `osint-brief-${serviceId}.${format}`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  const handleResetAndClose = () => {
    setGeneratedBrief(null);
    setErrors({});
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="intake-modal-title"
      onClick={handleResetAndClose}
    >
      <div
        className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-lg bg-surface-container border border-outline p-6 lg:p-8 flex flex-col gap-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 border-b border-outline pb-4">
          <div>
            <p className="font-mono text-[11px] text-cyan-accent">
              LOCAL BRIEF BUILDER · NOT TRANSMITTED REMOTELY
            </p>
            <h2
              id="intake-modal-title"
              className="font-headline text-[22px] lg:text-[24px] font-bold text-on-surface mt-1"
            >
              {generatedBrief ? 'Local Brief Summary Ready' : 'Prepare an OSINT Brief'}
            </h2>
            <p className="font-body text-[14px] text-on-surface-variant mt-1">
              {generatedBrief
                ? 'This local brief builder does not submit or store your data remotely. Copy or download your brief below, then continue on your preferred platform.'
                : 'Build a structured brief in your browser. Nothing is sent or stored on a server—you choose when and where to share it.'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetAndClose}
            aria-label="Close local brief builder"
            className="w-10 h-10 rounded border border-outline flex items-center justify-center text-on-surface-variant hover:text-on-surface transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {generatedBrief ? (
          <div className="flex flex-col gap-5">
            <div className="p-3.5 rounded bg-surface border border-cyan-accent/35 flex items-start gap-2.5 text-[13px] text-on-surface-variant">
              <ShieldCheck className="w-4 h-4 text-cyan-accent shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                <strong className="text-on-surface">Local-only brief builder:</strong> Nothing was
                transmitted or saved remotely. Use the buttons below to copy or download your brief,
                then open Fiverr, Upwork, or Linktree to message Abhijit Das.
              </span>
            </div>

            <pre className="p-4 rounded bg-surface border border-outline font-mono text-[12px] leading-[19px] text-on-surface whitespace-pre-wrap break-words max-h-64 overflow-y-auto">
              {generatedBrief.textSummary}
            </pre>

            {/* Copy / Download Controls */}
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-cyan-accent text-on-cyan-accent text-[13px] font-semibold hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4" aria-hidden="true" />
                    <span>Copied Brief</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" aria-hidden="true" />
                    <span>Copy Brief</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => handleDownload('txt')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded border border-outline bg-surface text-[13px] font-semibold text-on-surface hover:border-cyan-accent/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>Download .txt</span>
              </button>

              <button
                type="button"
                onClick={() => handleDownload('json')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded border border-outline bg-surface text-[13px] font-semibold text-on-surface hover:border-cyan-accent/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>Download .json</span>
              </button>

              <button
                type="button"
                onClick={() => setGeneratedBrief(null)}
                className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded text-[13px] font-semibold text-on-surface-variant hover:text-on-surface transition-colors ml-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent"
              >
                <FileEdit className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Edit Brief</span>
              </button>
            </div>

            {/* External Platform Continuation Links */}
            <div className="pt-4 border-t border-outline flex flex-col gap-3">
              <p className="font-title text-[14px] font-semibold text-on-surface">
                Continue on an Official Platform
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {EXTERNAL_PLATFORMS.map((platform) => {
                  const isPreferred = platform.id === preferredPlatform;
                  return (
                    <a
                      key={platform.id}
                      href={platform.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent ${
                        isPreferred
                          ? 'bg-electric-blue text-on-electric-blue hover:opacity-90'
                          : 'bg-surface border border-outline text-on-surface hover:border-cyan-accent/50'
                      }`}
                    >
                      <span>{platform.label}</span>
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-[13px] font-semibold text-on-surface">Service *</span>
                <select
                  value={serviceId}
                  onChange={(e) => setServiceId(e.target.value as ServiceId)}
                  className="w-full px-3 py-2.5 rounded bg-surface border border-outline text-[14px] text-on-surface focus:outline-none focus:border-cyan-accent"
                >
                  {SERVICES.map((service) => (
                    <option key={service.id} value={service.id}>
                      {service.title}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[13px] font-semibold text-on-surface">
                  Region (optional)
                </span>
                <select
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  className="w-full px-3 py-2.5 rounded bg-surface border border-outline text-[14px] text-on-surface focus:outline-none focus:border-cyan-accent"
                >
                  <option value="">Not specified</option>
                  {WORKSPACE_REGIONS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="brief-objective" className="text-[13px] font-semibold text-on-surface">
                Research Objective *
              </label>
              <textarea
                id="brief-objective"
                rows={3}
                value={objective}
                onChange={(e) => {
                  setObjective(e.target.value);
                  if (errors.objective) setErrors((prev) => ({ ...prev, objective: undefined }));
                }}
                aria-invalid={Boolean(errors.objective)}
                aria-describedby={errors.objective ? 'brief-objective-error' : undefined}
                placeholder="Describe what you need verified from public sources and why..."
                className={`w-full px-3.5 py-2.5 rounded bg-surface border text-[14px] text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:border-cyan-accent resize-y ${
                  errors.objective ? 'border-error' : 'border-outline'
                }`}
              />
              {errors.objective && (
                <p id="brief-objective-error" role="alert" className="text-[12px] text-error">
                  {errors.objective}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="brief-identifiers"
                className="text-[13px] font-semibold text-on-surface"
              >
                Identifiers / URLs You Choose to Provide *
              </label>
              <textarea
                id="brief-identifiers"
                rows={2}
                value={identifiers}
                onChange={(e) => {
                  setIdentifiers(e.target.value);
                  if (errors.identifiers) {
                    setErrors((prev) => ({ ...prev, identifiers: undefined }));
                  }
                }}
                aria-invalid={Boolean(errors.identifiers)}
                aria-describedby={errors.identifiers ? 'brief-identifiers-error' : undefined}
                placeholder="e.g., organization name, public domain, URL, or public username"
                className={`w-full px-3.5 py-2.5 rounded bg-surface border font-mono text-[13px] text-on-surface placeholder:font-body placeholder:text-on-surface-variant/60 focus:outline-none focus:border-cyan-accent resize-y ${
                  errors.identifiers ? 'border-error' : 'border-outline'
                }`}
              />
              {errors.identifiers && (
                <p id="brief-identifiers-error" role="alert" className="text-[12px] text-error">
                  {errors.identifiers}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <fieldset className="flex flex-col gap-2">
                <legend className="text-[13px] font-semibold text-on-surface mb-1">
                  Preferred Contact Platform *
                </legend>
                <div className="grid grid-cols-3 gap-2">
                  {EXTERNAL_PLATFORMS.map((platform) => {
                    const active = preferredPlatform === platform.id;
                    return (
                      <button
                        key={platform.id}
                        type="button"
                        onClick={() => setPreferredPlatform(platform.id)}
                        aria-pressed={active}
                        className={`px-3 py-2 rounded text-[13px] font-semibold border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent ${
                          active
                            ? 'bg-cyan-accent text-on-cyan-accent border-cyan-accent'
                            : 'bg-surface border-outline text-on-surface-variant hover:text-on-surface'
                        }`}
                      >
                        {platform.label}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <label className="flex flex-col gap-1.5">
                <span className="text-[13px] font-semibold text-on-surface">
                  Additional Notes (optional)
                </span>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Context, timeframe, or constraints"
                  className="w-full px-3.5 py-2 rounded bg-surface border border-outline text-[14px] text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:border-cyan-accent"
                />
              </label>
            </div>

            {/* Lawful-purpose checkbox */}
            <div className="flex flex-col gap-1.5">
              <label className="flex items-start gap-3 p-3.5 rounded bg-surface border border-outline cursor-pointer">
                <input
                  type="checkbox"
                  checked={lawfulConfirmed}
                  onChange={(e) => {
                    setLawfulConfirmed(e.target.checked);
                    if (errors.lawfulConfirmed) {
                      setErrors((prev) => ({ ...prev, lawfulConfirmed: undefined }));
                    }
                  }}
                  aria-invalid={Boolean(errors.lawfulConfirmed)}
                  className="mt-1 w-4 h-4 rounded border-outline bg-surface-container text-cyan-accent focus:ring-cyan-accent"
                />
                <span className="text-[13px] leading-[20px] text-on-surface-variant">
                  I confirm this inquiry has a legitimate, lawful purpose, does not involve
                  harassment, doxxing, or unauthorized access, and seeks public-source research
                  only. *
                </span>
              </label>
              {errors.lawfulConfirmed && (
                <p role="alert" className="text-[12px] text-error">
                  {errors.lawfulConfirmed}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-outline">
              <span className="text-[12px] text-on-surface-variant">
                Local brief builder only — nothing is transmitted or stored remotely.
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleResetAndClose}
                  className="px-4 py-2.5 rounded border border-outline text-[14px] font-semibold text-on-surface-variant hover:text-on-surface transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded bg-cyan-accent text-on-cyan-accent text-[14px] font-semibold hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent"
                >
                  Generate Local Brief
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
