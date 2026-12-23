import {
  AtSign,
  ClipboardList,
  Compass,
  FileCheck2,
  FileText,
  Fingerprint,
  IdCard,
  SearchCheck,
  ShieldAlert,
} from 'lucide-react';
import type { ProcessStep, ServiceItem } from '../types';

export function ServiceIcon({
  name,
  className = 'w-5 h-5',
}: {
  name: ServiceItem['iconName'];
  className?: string;
}) {
  switch (name) {
    case 'person_search':
      return <SearchCheck className={className} aria-hidden="true" />;
    case 'gpp_maybe':
      return <ShieldAlert className={className} aria-hidden="true" />;
    case 'badge':
      return <IdCard className={className} aria-hidden="true" />;
    case 'alternate_email':
      return <AtSign className={className} aria-hidden="true" />;
    case 'fingerprint':
      return <Fingerprint className={className} aria-hidden="true" />;
  }
}

export function ProcessIcon({
  name,
  className = 'w-5 h-5',
}: {
  name: ProcessStep['iconName'];
  className?: string;
}) {
  switch (name) {
    case 'assignment':
      return <ClipboardList className={className} aria-hidden="true" />;
    case 'travel_explore':
      return <Compass className={className} aria-hidden="true" />;
    case 'fact_check':
      return <FileCheck2 className={className} aria-hidden="true" />;
    case 'description':
      return <FileText className={className} aria-hidden="true" />;
  }
}
