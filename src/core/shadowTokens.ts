/**
 * Shared Design Tokens for In-Page Shadow DOM Overlays ("PowerToys for Web Browsing").
 * Pure CSS custom properties & z-index constants — safe for Content Scripts (no React imports).
 */

export type OverlayTheme = "dark" | "light"

/**
 * Standardized z-index tiers for floating in-page overlays.
 */
export const OVERLAY_Z_INDEX = {
  backdrop: 2147483644,
  fab: 2147483645,
  panel: 2147483646,
  hud: 2147483647
} as const

/**
 * Base Shadow DOM reset and `--ba-*` CSS token definitions.
 * Defaults to Dark Slate + Indigo theme and adapts to Light theme via `[data-ba-theme="light"]`.
 */
export const SHADOW_BASE_CSS = `
  :host {
    --ba-font-sans: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
    --ba-font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;

    /* Surfaces (Dark Default — Slate-900 / Slate-800) */
    --ba-surface-app: #0f172a;
    --ba-surface-subtle: rgba(30, 41, 59, 0.6);
    --ba-surface-hover: rgba(51, 65, 85, 0.78);
    --ba-surface-elevated: #1e293b;
    --ba-surface-glass: rgba(15, 23, 42, 0.92);
    --ba-surface-glass-soft: rgba(15, 23, 42, 0.76);
    --ba-surface-glass-hover: rgba(30, 41, 59, 0.94);
    --ba-surface-viewport: rgba(0, 0, 0, 0.25);
    --ba-backdrop: rgba(15, 23, 42, 0.14);

    /* Borders & Dividers */
    --ba-border: rgba(255, 255, 255, 0.15);
    --ba-border-subtle: rgba(148, 163, 184, 0.22);
    --ba-border-divider: rgba(148, 163, 184, 0.14);
    --ba-border-focus: rgba(99, 102, 241, 0.5);

    /* Typography */
    --ba-text-primary: #f8fafc;
    --ba-text-secondary: #cbd5e1;
    --ba-text-muted: #94a3b8;
    --ba-text-faint: #64748b;

    /* Brand Accent (Indigo) */
    --ba-accent: #6366f1;
    --ba-accent-soft: #818cf8;
    --ba-accent-hover: #4f46e5;
    --ba-accent-subtle: rgba(99, 102, 241, 0.2);
    --ba-accent-border: rgba(129, 140, 248, 0.45);
    --ba-accent-text: #c7d2fe;
    --ba-accent-glow: rgba(99, 102, 241, 0.45);

    /* Semantic Status Colors */
    --ba-info: #38bdf8;
    --ba-info-subtle: rgba(56, 189, 248, 0.18);
    --ba-info-border: rgba(56, 189, 248, 0.36);
    --ba-info-text: #bae6fd;

    --ba-success: #34d399;
    --ba-success-subtle: rgba(16, 185, 129, 0.18);
    --ba-success-border: rgba(52, 211, 153, 0.36);
    --ba-success-text: #6ee7b7;

    --ba-warning: #fbbf24;
    --ba-warning-subtle: rgba(245, 158, 11, 0.18);
    --ba-warning-border: rgba(251, 191, 36, 0.4);
    --ba-warning-text: #fde68a;

    --ba-danger: #f87171;
    --ba-danger-subtle: rgba(239, 68, 68, 0.18);
    --ba-danger-border: rgba(248, 113, 113, 0.38);
    --ba-danger-text: #fca5a5;

    /* Geometry, Glass & Elevation */
    --ba-radius-sm: 6px;
    --ba-radius-md: 8px;
    --ba-radius-lg: 12px;
    --ba-radius-xl: 16px;
    --ba-radius-pill: 9999px;

    --ba-blur-sm: blur(10px);
    --ba-blur-md: blur(12px);
    --ba-blur-lg: blur(16px) saturate(160%);

    --ba-shadow-sm: 0 4px 14px rgba(0, 0, 0, 0.35), 0 1px 3px rgba(0, 0, 0, 0.2);
    --ba-shadow-md: 0 10px 28px rgba(0, 0, 0, 0.48), 0 0 0 1px rgba(0, 0, 0, 0.25);
    --ba-shadow-lg: 0 20px 40px rgba(0, 0, 0, 0.58), 0 0 0 1px rgba(255, 255, 255, 0.06);

    /* Motion */
    --ba-ease-out: cubic-bezier(0.16, 1, 0.3, 1);
    --ba-duration-fast: 120ms;
    --ba-duration-normal: 180ms;

    font-family: var(--ba-font-sans);
  }

  :host([data-ba-theme="light"]) {
    --ba-surface-app: #f8fafc;
    --ba-surface-subtle: rgba(241, 245, 249, 0.9);
    --ba-surface-hover: rgba(226, 232, 240, 0.92);
    --ba-surface-elevated: #ffffff;
    --ba-surface-glass: rgba(255, 255, 255, 0.95);
    --ba-surface-glass-soft: rgba(255, 255, 255, 0.88);
    --ba-surface-glass-hover: rgba(255, 255, 255, 0.98);
    --ba-surface-viewport: rgba(15, 23, 42, 0.04);
    --ba-backdrop: rgba(15, 23, 42, 0.08);

    --ba-border: rgba(15, 23, 42, 0.12);
    --ba-border-subtle: rgba(15, 23, 42, 0.1);
    --ba-border-divider: rgba(15, 23, 42, 0.08);
    --ba-border-focus: rgba(79, 70, 229, 0.45);

    --ba-text-primary: #0f172a;
    --ba-text-secondary: #334155;
    --ba-text-muted: #64748b;
    --ba-text-faint: #94a3b8;

    --ba-accent: #4f46e5;
    --ba-accent-soft: #4f46e5;
    --ba-accent-hover: #4338ca;
    --ba-accent-subtle: rgba(79, 70, 229, 0.1);
    --ba-accent-border: rgba(79, 70, 229, 0.35);
    --ba-accent-text: #4338ca;
    --ba-accent-glow: rgba(79, 70, 229, 0.32);

    --ba-info: #0284c7;
    --ba-info-subtle: rgba(2, 132, 199, 0.1);
    --ba-info-border: rgba(2, 132, 199, 0.3);
    --ba-info-text: #0369a1;

    --ba-success: #059669;
    --ba-success-subtle: rgba(5, 150, 105, 0.1);
    --ba-success-border: rgba(5, 150, 105, 0.3);
    --ba-success-text: #047857;

    --ba-warning: #b45309;
    --ba-warning-subtle: rgba(217, 119, 6, 0.12);
    --ba-warning-border: rgba(217, 119, 6, 0.35);
    --ba-warning-text: #92400e;

    --ba-danger: #dc2626;
    --ba-danger-subtle: rgba(220, 38, 38, 0.1);
    --ba-danger-border: rgba(220, 38, 38, 0.3);
    --ba-danger-text: #b91c1c;

    --ba-shadow-sm: 0 4px 14px rgba(15, 23, 42, 0.12), 0 1px 3px rgba(15, 23, 42, 0.08);
    --ba-shadow-md: 0 12px 32px rgba(15, 23, 42, 0.16), 0 0 0 1px rgba(15, 23, 42, 0.05);
    --ba-shadow-lg: 0 20px 42px rgba(15, 23, 42, 0.22), 0 0 0 1px rgba(15, 23, 42, 0.08);
  }

  *, *::before, *::after { box-sizing: border-box; }
  svg { display: block; margin: 0; padding: 0; flex-shrink: 0; }
  button { font-family: inherit; line-height: 1; margin: 0; }
`
