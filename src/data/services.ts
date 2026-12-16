export interface Service {
  id: string;
  title: string;
  description: string;
  /** What the starting price covers. */
  includes: string[];
  /** What costs extra, said up front. */
  extra?: string;
  /** Starting price in Sri Lankan rupees. Leave null to show "Quoted in LKR". */
  priceLkr: number | null;
  /** Optional US dollar price for clients outside Sri Lanka. */
  priceUsd?: number;
}

export const services: Service[] = [
  {
    id: 'automotive-diagnostics',
    title: 'Automotive diagnostics',
    description: 'Diagnostic troubleshooting for vehicle electrical and electronic faults.',
    includes: ['one visit', 'a full system scan', 'an explanation of the faults', 'a written summary'],
    extra: 'Repairs, parts and travel cost extra.',
    priceLkr: 3500,
  },
  {
    id: 'ui-ux-design',
    title: 'UI/UX design',
    description: 'Clean, accessible interfaces for web applications and mobile dashboards.',
    includes: ['up to 3 screens designed in Figma', '2 rounds of revisions'],
    extra: 'More screens are quoted separately.',
    priceLkr: 30000,
  },
  {
    id: 'embedded-systems',
    title: 'Embedded systems',
    description: 'ESP32 prototypes that connect sensors with real-time web displays.',
    includes: ['one ESP32 prototype with 1 or 2 sensors', 'the code', 'a wiring diagram'],
    extra: 'Parts cost extra.',
    priceLkr: 25000,
  },
  {
    id: 'brand-identity',
    title: 'Brand identity',
    description: 'Complete visual identities for automotive and tech ventures.',
    includes: ['a logo', 'colours', 'fonts', 'a short brand guide', '2 rounds of revisions'],
    priceLkr: 20000,
  },
];
