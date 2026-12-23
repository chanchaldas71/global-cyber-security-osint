import { useState } from 'react';
import { ArrowRight, Compass } from 'lucide-react';
import { SERVICES } from '../data/osintData';
import type { ServiceId, ServiceItem } from '../types';

interface RadarPanelProps {
  onInspectService: (service: ServiceItem) => void;
}

export function RadarPanel({ onInspectService }: RadarPanelProps) {
  const [selectedServiceId, setSelectedServiceId] = useState<ServiceId>('background-check');
  const activeService =
    SERVICES.find((service) => service.id === selectedServiceId) ?? SERVICES[0];

  return (
    <div className="relative rounded-lg bg-surface-container/85 backdrop-blur-md border border-outline p-6 flex flex-col gap-5">
      {/* Panel Header */}
      <div className="flex items-center justify-between gap-3 border-b border-outline pb-4">
        <div className="flex items-center gap-2 min-w-0">
          <Compass className="w-[18px] h-[18px] text-cyan-accent shrink-0" aria-hidden="true" />
          <span className="font-mono text-[12px] tracking-[0.2px] text-on-surface truncate">
            RESEARCH FOCUS MODEL
          </span>
        </div>
        <span className="font-mono text-[11px] text-on-surface-variant whitespace-nowrap shrink-0">
          Public Sources Only
        </span>
      </div>

      {/* Selectable Service Focus Chips */}
      <div
        role="group"
        aria-label="Select a research focus area"
        className="flex flex-wrap gap-2"
      >
        {SERVICES.map((service) => {
          const isSelected = service.id === activeService.id;
          return (
            <button
              key={service.id}
              type="button"
              onClick={() => setSelectedServiceId(service.id)}
              aria-pressed={isSelected}
              className={`px-3 py-1.5 rounded text-[12px] font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent ${
                isSelected
                  ? 'bg-cyan-accent text-on-cyan-accent'
                  : 'bg-surface border border-outline text-on-surface-variant hover:text-on-surface hover:border-cyan-accent/40'
              }`}
            >
              {service.title}
            </button>
          );
        })}
      </div>

      {/* Abstract Network Radar SVG */}
      <div className="relative w-full aspect-[4/3] rounded bg-surface border border-outline overflow-hidden flex items-center justify-center">
        <svg
          viewBox="0 0 400 300"
          className="w-full h-full"
          aria-label={`Abstract OSINT research network focusing on ${activeService.title}`}
          role="img"
        >
          <defs>
            <radialGradient id="radarGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#00D4FF" stopOpacity="0.2" />
              <stop offset="65%" stopColor="#2563EB" stopOpacity="0.06" />
              <stop offset="100%" stopColor="#050B1A" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="sweepGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#00D4FF" stopOpacity="0" />
              <stop offset="100%" stopColor="#00D4FF" stopOpacity="0.16" />
            </linearGradient>
          </defs>

          <rect width="400" height="300" fill="#050B1A" />
          <circle cx="200" cy="150" r="132" fill="url(#radarGlow)" />

          {/* Concentric Abstract Rings */}
          <circle cx="200" cy="150" r="44" fill="none" stroke="#2A3041" strokeDasharray="3 3" />
          <circle cx="200" cy="150" r="88" fill="none" stroke="#2A3041" strokeDasharray="4 4" />
          <circle cx="200" cy="150" r="132" fill="none" stroke="#263237" />

          {/* Axis Lines */}
          <line x1="200" y1="14" x2="200" y2="286" stroke="#2A3041" strokeWidth="0.75" />
          <line x1="24" y1="150" x2="376" y2="150" stroke="#2A3041" strokeWidth="0.75" />

          {/* Gentle Sweep Arm (disabled automatically when prefers-reduced-motion is set) */}
          <g className="radar-sweep-arm pointer-events-none">
            <path d="M200,150 L200,18 A132,132 0 0,1 302,66 Z" fill="url(#sweepGradient)" />
            <line x1="200" y1="150" x2="200" y2="18" stroke="#00D4FF" strokeOpacity="0.32" strokeWidth="1" />
          </g>

          {/* Abstract Connection Lines between Service Nodes */}
          {SERVICES.map((service) => {
            const isSelected = service.id === activeService.id;
            return (
              <line
                key={`edge-${service.id}`}
                x1="200"
                y1="150"
                x2={service.nodePosition.cx}
                y2={service.nodePosition.cy}
                stroke={isSelected ? '#00D4FF' : '#2563EB'}
                strokeOpacity={isSelected ? 0.85 : 0.35}
                strokeWidth={isSelected ? 1.8 : 1}
              />
            );
          })}

          <path
            d="M112,96 L292,92 L286,204 L120,204 Z"
            fill="none"
            stroke="#2A3041"
            strokeWidth="1"
            strokeDasharray="3 3"
          />

          {/* Interactive Service Nodes */}
          {SERVICES.map((service) => {
            const isSelected = service.id === activeService.id;
            return (
              <g
                key={service.id}
                role="button"
                tabIndex={0}
                aria-label={`Focus on ${service.title}`}
                onClick={() => setSelectedServiceId(service.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedServiceId(service.id);
                  }
                }}
                className="cursor-pointer focus:outline-none"
              >
                <circle cx={service.nodePosition.cx} cy={service.nodePosition.cy} r={18} fill="transparent" />
                {isSelected && (
                  <circle
                    cx={service.nodePosition.cx}
                    cy={service.nodePosition.cy}
                    r={14}
                    fill="#00D4FF"
                    fillOpacity="0.14"
                    stroke="#00D4FF"
                    strokeOpacity="0.85"
                    strokeWidth="1.25"
                  />
                )}
                <circle
                  cx={service.nodePosition.cx}
                  cy={service.nodePosition.cy}
                  r={isSelected ? 6 : 4.5}
                  fill={isSelected ? '#00D4FF' : '#2563EB'}
                />
              </g>
            );
          })}
        </svg>
      </div>

      {/* Selected Service Focus Summary */}
      <div className="p-4 rounded bg-surface border border-outline flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-title text-[16px] font-semibold text-on-surface">
            {activeService.title}
          </h2>
          <button
            type="button"
            onClick={() => onInspectService(activeService)}
            className="inline-flex items-center gap-1 text-[13px] font-semibold text-cyan-accent hover:opacity-80 transition-opacity whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent rounded"
          >
            <span>Scope &amp; sources</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
        <p className="font-body text-[13px] leading-[20px] text-on-surface-variant">
          {activeService.lawfulScope}
        </p>
      </div>
    </div>
  );
}
