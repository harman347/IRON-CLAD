import type { SVGProps } from "react";

import type { ServiceItem } from "@/config/site";

type IconProps = SVGProps<SVGSVGElement>;

const base = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  viewBox: "0 0 24 24",
};

export function ReplacementIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M3 11.5 12 4l9 7.5" />
      <path d="M5 10.5V20h14v-9.5" />
      <path d="M9.5 20v-5h5v5" />
    </svg>
  );
}

export function StormIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M7 16a4 4 0 0 1-.5-7.97A5.5 5.5 0 0 1 17 8.5a3.5 3.5 0 0 1 .5 6.96" />
      <path d="m12 13-2 4h3l-2 4" />
    </svg>
  );
}

export function InspectionIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <circle cx="11" cy="11" r="6" />
      <path d="m20 20-3.5-3.5" />
      <path d="M9 11h4M11 9v4" />
    </svg>
  );
}

export function GutterIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M3 8h18" />
      <path d="M3 8v3a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8" />
      <path d="M7 16v3M12 16v4M17 16v3" />
    </svg>
  );
}

export function CommercialIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M3 21h18" />
      <path d="M5 21V7l7-4 7 4v14" />
      <path d="M9 21v-4h6v4" />
      <path d="M9 10h.01M15 10h.01M9 13.5h.01M15 13.5h.01" />
    </svg>
  );
}

export function EmergencyIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M10.3 3.8 2 18a1.5 1.5 0 0 0 1.3 2.2h17.4A1.5 1.5 0 0 0 22 18L13.7 3.8a1.5 1.5 0 0 0-2.6 0Z" />
      <path d="M12 9v4M12 16.5h.01" />
    </svg>
  );
}

const map = {
  replacement: ReplacementIcon,
  storm: StormIcon,
  inspection: InspectionIcon,
  gutter: GutterIcon,
  commercial: CommercialIcon,
  emergency: EmergencyIcon,
} satisfies Record<ServiceItem["icon"], (p: IconProps) => JSX.Element>;

export function ServiceIcon({
  name,
  ...props
}: { name: ServiceItem["icon"] } & IconProps) {
  const Cmp = map[name];
  return <Cmp {...props} />;
}

export function StarIcon({ filled = true, ...props }: { filled?: boolean } & IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.2} {...props}>
      <path d="m12 2.5 2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 18.9 6.1 21l1.2-6.5-4.8-4.6 6.6-.9Z" />
    </svg>
  );
}

export function PhoneIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M5 4h3l1.5 4-2 1.5a11 11 0 0 0 5 5l1.5-2 4 1.5v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" />
    </svg>
  );
}

export function CheckIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="m20 6-11 11-5-5" />
    </svg>
  );
}

export function ArrowIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}
