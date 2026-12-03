/** Small line icons drawn inline so they look the same on every phone (emoji don't). */
type P = { size?: number };

const base = (size: number) => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
});

export const HomeIcon = ({ size = 24 }: P) => (
  <svg {...base(size)}><path d="M3 10.5 12 3l9 7.5" /><path d="M5 9.5V21h14V9.5" /><path d="M10 21v-6h4v6" /></svg>
);
export const ReceiptIcon = ({ size = 24 }: P) => (
  <svg {...base(size)}><path d="M6 2h12v20l-3-2-3 2-3-2-3 2z" /><path d="M9 7h6M9 11h6M9 15h4" /></svg>
);
export const WalletIcon = ({ size = 24 }: P) => (
  <svg {...base(size)}><rect x="3" y="6" width="18" height="14" rx="3" /><path d="M3 10h18" /><circle cx="16.5" cy="15" r="1.2" fill="currentColor" stroke="none" /><path d="M7 6V4h10v2" /></svg>
);
export const GlobeIcon = ({ size = 24 }: P) => (
  <svg {...base(size)}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></svg>
);
export const ChatIcon = ({ size = 24 }: P) => (
  <svg {...base(size)}><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" /></svg>
);
export const PhoneIcon = ({ size = 20 }: P) => (
  <svg {...base(size)}><path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z" /></svg>
);
export const PinIcon = ({ size = 20 }: P) => (
  <svg {...base(size)}><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></svg>
);
export const CheckIcon = ({ size = 16 }: P) => (
  <svg {...base(size)} strokeWidth={2.5}><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
);
export const AlertIcon = ({ size = 22 }: P) => (
  <svg {...base(size)}><path d="M12 3 2 20h20z" /><path d="M12 10v4M12 17.5v.01" /></svg>
);
export const ShieldIcon = ({ size = 20 }: P) => (
  <svg {...base(size)}><path d="M12 3 4 6v6c0 4.5 3.4 8.2 8 9 4.6-.8 8-4.5 8-9V6z" /></svg>
);
export const ArrowLeftIcon = ({ size = 20 }: P) => (
  <svg {...base(size)}><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
);
export const ExternalIcon = ({ size = 14 }: P) => (
  <svg {...base(size)}><path d="M7 17 17 7M9 7h8v8" /></svg>
);
export const XIcon = ({ size = 14 }: P) => (
  <svg {...base(size)} strokeWidth={2.5}><path d="M6 6l12 12M18 6 6 18" /></svg>
);
export const BriefcaseIcon = ({ size = 24 }: P) => (
  <svg {...base(size)}><rect x="3" y="7" width="18" height="13" rx="2.5" /><path d="M8.5 7V5a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v2M3 13h18" /></svg>
);
