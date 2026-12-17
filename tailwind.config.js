/** @type {import('tailwindcss').Config} */
module.exports = {
  mode: "jit",
  darkMode: "class",
  content: [
    "./src/**/*.{ts,tsx,html,css}"
  ],
  theme: {
    extend: {
      colors: {
        app: {
          DEFAULT: "var(--bg-app)",
          header: "var(--bg-header)",
          surface: "var(--bg-surface)",
          "surface-hover": "var(--bg-surface-hover)",
          elevated: "var(--bg-elevated)",
          glass: "var(--bg-glass)",
          backdrop: "var(--bg-backdrop)"
        },
        border: {
          subtle: "var(--border-subtle)",
          divider: "var(--border-divider)",
          focus: "var(--border-focus)"
        },
        content: {
          primary: "var(--text-primary)",
          secondary: "var(--text-secondary)",
          muted: "var(--text-muted)",
          faint: "var(--text-faint)"
        },
        accent: {
          DEFAULT: "rgb(var(--accent-primary-rgb) / <alpha-value>)",
          hover: "var(--accent-hover)",
          subtle: "var(--accent-subtle)",
          glow: "var(--accent-glow)"
        },
        status: {
          danger: "var(--color-danger)",
          "danger-hover": "var(--color-danger-hover)",
          "danger-subtle": "var(--color-danger-subtle)",
          "danger-border": "var(--color-danger-border)",
          success: "var(--color-success)",
          "success-subtle": "var(--color-success-subtle)",
          "success-border": "var(--color-success-border)",
          warning: "var(--color-warning)",
          "warning-subtle": "var(--color-warning-subtle)",
          "warning-border": "var(--color-warning-border)",
          info: "var(--color-info)",
          "info-subtle": "var(--color-info-subtle)",
          "info-border": "var(--color-info-border)"
        }
      },
      fontFamily: {
        sans: [
          "-apple-system",
          "BlinkMacSystemFont",
          '"Segoe UI"',
          "Roboto",
          '"Helvetica Neue"',
          "Arial",
          "sans-serif"
        ],
        mono: [
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "Monaco",
          "Consolas",
          '"Liberation Mono"',
          '"Courier New"',
          "monospace"
        ]
      }
    }
  },
  plugins: []
};
