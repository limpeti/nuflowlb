type P = { size?: number; className?: string };
const base = (size: number) => ({ width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "aria-hidden": true as const });

export const FacebookIcon = ({ size = 20, className }: P) => (
  <svg {...base(size)} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M15 3h-2.5A3.5 3.5 0 0 0 9 6.5V10H6v4h3v7h4v-7h3l1-4h-4V7a1 1 0 0 1 1-1h2z" />
  </svg>
);
export const InstagramIcon = ({ size = 20, className }: P) => (
  <svg {...base(size)} strokeWidth={2} className={className}>
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.5" cy="6.5" r=".6" fill="currentColor" />
  </svg>
);
export const MailIcon = ({ size = 17, className }: P) => (
  <svg {...base(size)} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="3" y="5" width="18" height="14" rx="1" />
    <path d="M3 7l9 6 9-6" />
  </svg>
);
export const MenuIcon = ({ size = 22 }: P) => (
  <svg {...base(size)} strokeWidth={2.5}><path d="M3 6h18M3 12h18M3 18h12" /></svg>
);
export const CloseIcon = ({ size = 22 }: P) => (
  <svg {...base(size)} strokeWidth={2.5} strokeLinecap="square"><path d="M5 5l14 14M19 5L5 19" /></svg>
);
export const PlayIcon = ({ size = 28 }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M8 5v14l11-7z" /></svg>
);
export const ArrowIcon = ({ size = 26, dir = "right" }: P & { dir?: "left" | "right" }) => (
  <svg {...base(size)} strokeWidth={3} strokeLinecap="square">
    <path d={dir === "right" ? "M9 5l7 7-7 7" : "M15 5l-7 7 7 7"} />
  </svg>
);
export const LinkIcon = ({ size = 16 }: P) => (
  <svg {...base(size)} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" />
    <path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" />
  </svg>
);

/** A „flowba jövünk” jel: napszemüveges fej, akcentszínnel. */
export const FlowIcon = ({ size = 17, className = "" }: P) => (
  <svg {...base(size)} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={`ml-1.5 inline-block align-[-3px] text-accent ${className}`}>
    <circle cx="12" cy="12" r="10" />
    <path d="M4 9h16" />
    <path d="M6 9h5v1.5a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2z" fill="currentColor" />
    <path d="M13 9h5v1.5a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2z" fill="currentColor" />
    <path d="M8.5 15.5q3.5 2.8 7 0" />
  </svg>
);

export const SearchIcon = ({ size = 20 }: P) => (
  <svg {...base(size)} strokeWidth={2.2} strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
);
