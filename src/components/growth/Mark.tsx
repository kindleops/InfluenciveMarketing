import { PLATFORM, type PlatformSlug } from "./platform-marks";

/*
 * Platform marks for the growth pages' product screens. Single-color marks
 * come from Simple Icons (platform-marks.ts) in their owner's color; the
 * multi-color ones (Google Ads, Google Analytics, Looker Studio, the Maps
 * pin) are drawn here in their owners' colors, simplified to read at the
 * sizes a product's top bar uses. Each mark is a trademark of its owner.
 */

export type MarkName = PlatformSlug | "ads" | "ga4" | "studio" | "pin" | "klaviyo" | "google" | "star" | "flask" | "envelope" | "chart" | "flow" | "segment" | "house" | "tile";

/** "tile" is a neutral letter tile for a product drawn without its logo; "house" a neutral glyph for a neighborhood network. */
export function Mark({ name, size = 18, mono, label }: { name: MarkName; size?: number; mono?: string; label?: string }) {
  const box = { width: size, height: size, viewBox: "0 0 24 24", "aria-hidden": true as const, focusable: false as const };
  switch (name) {
    case "ads":
      return (
        <svg {...box}>
          <path d="M6.2 18.2 11.6 5.6" stroke={mono ?? "#FBBC04"} strokeWidth="6.4" strokeLinecap="round" />
          <path d="M12.4 5.6 17.8 18.2" stroke={mono ?? "#4285F4"} strokeWidth="6.4" strokeLinecap="round" />
          <circle cx="6.2" cy="18.2" r="3.4" fill={mono ?? "#34A853"} />
        </svg>
      );
    case "ga4":
      return (
        <svg {...box}>
          <rect x="15.4" y="2.4" width="6" height="19.2" rx="3" fill={mono ?? "#F9AB00"} />
          <rect x="9" y="9.6" width="6" height="12" rx="3" fill={mono ?? "#E37400"} />
          <circle cx="5.6" cy="18.6" r="3" fill={mono ?? "#E37400"} />
        </svg>
      );
    case "studio":
      return (
        <svg {...box}>
          <circle cx="9" cy="9" r="6.4" fill={mono ?? "#4285F4"} />
          <circle cx="16.4" cy="16.4" r="4.6" fill={mono ?? "#669DF6"} />
          <circle cx="9" cy="9" r="2.6" fill="#fff" />
        </svg>
      );
    case "pin":
      return (
        <svg {...box}>
          <path d="M12 1.8a7.4 7.4 0 0 0-7.4 7.4c0 5.4 7.4 13 7.4 13s7.4-7.6 7.4-13A7.4 7.4 0 0 0 12 1.8z" fill={mono ?? "#EA4335"} />
          <circle cx="12" cy="9.2" r="2.7" fill="#fff" />
        </svg>
      );
    case "star":
      return (
        <svg {...box}>
          <path d="M12 2.4l2.9 6.1 6.7.8-4.9 4.6 1.3 6.6L12 17.2l-6 3.3 1.3-6.6-4.9-4.6 6.7-.8z" fill={mono ?? "#FBBC04"} />
        </svg>
      );
    case "flask":
      return (
        <svg {...box}>
          <path d="M9 2.5h6M10 2.5v6.2L4.6 18.4A2.2 2.2 0 0 0 6.5 21.5h11a2.2 2.2 0 0 0 1.9-3.1L14 8.7V2.5" fill="none" stroke={mono ?? "#2f45c8"} strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M6.4 15.5h11.2l1.8 2.9a2.2 2.2 0 0 1-1.9 3.1h-11a2.2 2.2 0 0 1-1.9-3.1z" fill={mono ?? "#2f45c8"} />
        </svg>
      );
    case "flow":
      return (
        <svg {...box}>
          <path d="M12 7v4M12 11H6.5v4M12 11h5.5v4" fill="none" stroke={mono ?? "#5f6368"} strokeWidth="1.6" strokeLinejoin="round" />
          <rect x="8" y="2.5" width="8" height="5" rx="1.5" fill={mono ?? "#232426"} />
          <rect x="2.5" y="15" width="8" height="5" rx="1.5" fill={mono ?? "#2f45c8"} />
          <rect x="13.5" y="15" width="8" height="5" rx="1.5" fill="none" stroke={mono ?? "#232426"} strokeWidth="1.6" />
        </svg>
      );
    case "segment":
      return (
        <svg {...box}>
          <circle cx="9" cy="12" r="6.2" fill={mono ?? "#2f45c8"} opacity="0.85" />
          <circle cx="15" cy="12" r="6.2" fill="none" stroke={mono ?? "#232426"} strokeWidth="1.8" />
        </svg>
      );
    case "chart":
      return (
        <svg {...box}>
          <path d="M3.5 20.5h17" stroke={mono ?? "#3c4043"} strokeWidth="1.8" strokeLinecap="round" />
          <rect x="5" y="11" width="3.4" height="7" rx="1" fill={mono ?? "#1a73e8"} />
          <rect x="10.3" y="6" width="3.4" height="12" rx="1" fill={mono ?? "#1a73e8"} />
          <rect x="15.6" y="9" width="3.4" height="9" rx="1" fill={mono ?? "#188038"} />
        </svg>
      );
    case "envelope":
      return (
        <svg {...box}>
          <rect x="2.5" y="5" width="19" height="14" rx="2.5" fill="none" stroke={mono ?? "#232426"} strokeWidth="1.8" />
          <path d="M3.5 6.5l8.5 6.5 8.5-6.5" fill="none" stroke={mono ?? "#232426"} strokeWidth="1.8" strokeLinejoin="round" />
        </svg>
      );
    case "google":
      return (
        <svg {...box}>
          <path d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.9h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.4z" fill={mono ?? "#4285F4"} />
          <path d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1a5.9 5.9 0 0 1-5.5-4.1H3.2v2.6A10 10 0 0 0 12 22z" fill={mono ?? "#34A853"} />
          <path d="M6.5 14c-.2-.6-.3-1.3-.3-2s.1-1.4.3-2V7.4H3.2a10 10 0 0 0 0 9.2L6.5 14z" fill={mono ?? "#FBBC04"} />
          <path d="M12 6c1.5 0 2.8.5 3.9 1.5l2.9-2.9A10 10 0 0 0 3.2 7.4L6.5 10A5.9 5.9 0 0 1 12 6z" fill={mono ?? "#EA4335"} />
        </svg>
      );
    case "house":
      return (
        <svg {...box}>
          <rect width="24" height="24" rx="6" fill={mono ?? "#1f7a3a"} />
          <path d="M6 12.2 12 7l6 5.2V18h-4v-3.6h-4V18H6z" fill="#fff" />
        </svg>
      );
    case "tile":
      return (
        <svg {...box}>
          <rect width="24" height="24" rx="6" fill={mono ?? "#3a3c42"} />
          <text x="12" y="16.6" textAnchor="middle" fontSize="13" fontWeight="650" fill="#fff" fontFamily="var(--font-sans), system-ui, sans-serif" data-glyph="">
            {(label ?? "?").charAt(0)}
          </text>
        </svg>
      );
    case "klaviyo":
      return (
        <svg width={size * 3.4} height={size} viewBox="0 0 82 24" aria-hidden="true" focusable="false">
          <text x="0" y="18" fontSize="19" fontWeight="700" letterSpacing="-0.6" fill={mono ?? "#232426"} fontFamily="var(--font-sans), system-ui, sans-serif">
            klaviyo
          </text>
          <path d="M71 5h10l-2.6 3.6L81 12.2H71z" fill={mono ?? "#232426"} />
        </svg>
      );
    default: {
      const m = PLATFORM[name];
      return (
        <svg {...box} fill={mono ?? `#${m.hex}`}>
          <path d={m.path} />
        </svg>
      );
    }
  }
}
