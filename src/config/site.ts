/**
 * Single source of truth for all business information.
 * Swap any value here and it updates across the entire site, SEO, and JSON-LD.
 */

export interface ServiceItem {
  slug: string;
  name: string;
  blurb: string;
  /** Key used to pick an icon in components/Icons.tsx */
  icon:
    | "replacement"
    | "storm"
    | "inspection"
    | "gutter"
    | "commercial"
    | "emergency";
}

export interface Testimonial {
  name: string;
  city: string;
  rating: number;
  quote: string;
}

export const site = {
  name: "Ironclad Roofing Co.",
  shortName: "Ironclad Roofing",
  tagline: "We've Got You Covered.",
  description:
    "Dallas–Fort Worth's trusted roof replacement and storm-damage experts. GAF Master Elite® certified, licensed & insured, 25-year workmanship warranty. Free storm-damage inspections and $0-down financing.",
  url: "https://ironcladroofing.example",
  location: {
    city: "Dallas–Fort Worth",
    region: "TX",
    regionName: "Texas",
    country: "USA",
    streetAddress: "4820 Skyline Industrial Dr, Suite 210",
    addressLocality: "Fort Worth",
    postalCode: "76106",
    geo: { lat: 32.7555, lng: -97.3308 },
  },
  contact: {
    phone: "(555) 014-7625",
    phoneHref: "tel:+15550147625",
    email: "quotes@ironcladroofing.example",
    emailHref: "mailto:quotes@ironcladroofing.example",
  },
  license: {
    number: "TX Roofing License #RCAT-00482",
    short: "#RCAT-00482",
    statement: "Licensed & Insured",
  },
  credentials: [
    "GAF Master Elite® Certified",
    "25-Year Workmanship Warranty",
    "A+ BBB Accredited",
    "$0-Down Financing Available",
    "Free Storm-Damage Inspections",
  ],
  financing: "$0-down financing available • Free storm-damage inspections",
  hours: {
    display: "Mon–Sat 7am–7pm",
    emergency: "24/7 Emergency Line",
    /** Schema.org openingHours format */
    schema: ["Mo-Sa 07:00-19:00"],
  },
  rating: { value: 4.9, count: 612 },
  stats: [
    { value: 2400, suffix: "+", label: "Roofs Installed" },
    { value: 18, suffix: "", label: "Years in DFW" },
    { value: 25, suffix: "-Yr", label: "Workmanship Warranty" },
    { value: 4.9, suffix: "★", label: "Rating (600+ Reviews)", decimals: 1 },
  ] as ReadonlyArray<{
    value: number;
    suffix: string;
    label: string;
    decimals?: number;
  }>,
  trustStrip: [
    "Licensed & Insured",
    "GAF Master Elite®",
    "25-Yr Warranty",
    "A+ BBB",
  ],
  services: [
    {
      slug: "roof-replacement",
      name: "Roof Replacement",
      blurb:
        "Full tear-off and architectural shingle systems built to outlast Texas weather.",
      icon: "replacement",
    },
    {
      slug: "storm-hail-damage-repair",
      name: "Storm & Hail Damage Repair",
      blurb:
        "Fast, insurance-savvy repairs after hail and high winds — we handle the claim.",
      icon: "storm",
    },
    {
      slug: "roof-inspection",
      name: "Roof Inspection",
      blurb:
        "Free 21-point inspections with honest photo documentation, no pressure.",
      icon: "inspection",
    },
    {
      slug: "gutter-installation",
      name: "Gutter Installation",
      blurb:
        "Seamless aluminum gutters and guards that move water away from your home.",
      icon: "gutter",
    },
    {
      slug: "commercial-roofing",
      name: "Commercial Roofing",
      blurb:
        "TPO, modified bitumen, and metal systems for low-slope commercial buildings.",
      icon: "commercial",
    },
    {
      slug: "emergency-repair",
      name: "24/7 Emergency Repair",
      blurb:
        "Tarping and leak control around the clock — we answer when the storm hits.",
      icon: "emergency",
    },
  ] as ReadonlyArray<ServiceItem>,
  process: [
    {
      step: "01",
      title: "Inspect",
      body: "We climb up, document every slope with photos, and give you a straight answer — free.",
    },
    {
      step: "02",
      title: "Quote",
      body: "A clear, itemized proposal with material options and $0-down financing — no surprises.",
    },
    {
      step: "03",
      title: "Install",
      body: "Our certified crews tear off, dry-in, and install in days, then clean every nail.",
    },
    {
      step: "04",
      title: "Warranty",
      body: "You're covered by a 25-year workmanship warranty and GAF's manufacturer protection.",
    },
  ],
  serviceArea: {
    headline: "Proudly serving Dallas–Fort Worth",
    cities: [
      "Dallas",
      "Fort Worth",
      "Plano",
      "Arlington",
      "Frisco",
      "McKinney",
      "Irving",
    ],
  },
  testimonials: [
    {
      name: "Marcus T.",
      city: "Plano, TX",
      rating: 5,
      quote:
        "After the May hailstorm, Ironclad had an inspector out the next morning and handled my insurance claim start to finish. New roof in three days.",
    },
    {
      name: "Danielle R.",
      city: "Fort Worth, TX",
      rating: 5,
      quote:
        "The most professional crew I've ever hired. They protected my landscaping and you couldn't find a single nail when they left.",
    },
    {
      name: "Hector G.",
      city: "Arlington, TX",
      rating: 5,
      quote:
        "Got three bids. Ironclad wasn't the cheapest, but the workmanship warranty and GAF certification sold me. Zero regrets.",
    },
    {
      name: "Sarah & Wade P.",
      city: "Frisco, TX",
      rating: 5,
      quote:
        "$0 down financing let us replace the roof before it failed. Honest people who actually called back. Rare these days.",
    },
    {
      name: "Linda M.",
      city: "McKinney, TX",
      rating: 5,
      quote:
        "They found storm damage two other companies missed and it was fully covered by insurance. Saved us thousands.",
    },
    {
      name: "James O.",
      city: "Irving, TX",
      rating: 4,
      quote:
        "Great communication the whole way through. The crew was respectful and the new roof looks fantastic from the street.",
    },
    {
      name: "Priya K.",
      city: "Dallas, TX",
      rating: 5,
      quote:
        "Our commercial building leaked for years. Ironclad's TPO system finally fixed it and the price was fair. Highly recommend.",
    },
    {
      name: "Tom B.",
      city: "Plano, TX",
      rating: 5,
      quote:
        "Emergency tarp at 11pm during a downpour, then a beautiful new roof the following week. These folks are the real deal.",
    },
  ] as ReadonlyArray<Testimonial>,
  socials: [
    { label: "Facebook", href: "https://facebook.com" },
    { label: "Instagram", href: "https://instagram.com" },
    { label: "Google", href: "https://google.com" },
  ],
  nav: [
    { label: "Services", href: "/#services" },
    { label: "Process", href: "/#process" },
    { label: "Why Us", href: "/#why-us" },
    { label: "Reviews", href: "/#reviews" },
    { label: "Service Area", href: "/#service-area" },
  ],
} as const;

export type Site = typeof site;
