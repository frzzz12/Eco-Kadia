import containerQueries from '@tailwindcss/container-queries';

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      "colors": {
          "on-primary-fixed": "#002109",
          "on-primary-fixed-variant": "#005320",
          "tertiary-fixed": "#ffd9de",
          "on-surface-variant": "#3e4a3d",
          "surface-container-low": "#eff6ea",
          "on-background": "#171d16",
          "tertiary-container": "#c74668",
          "primary-fixed": "#7ffc97",
          "inverse-primary": "#62df7d",
          "inverse-on-surface": "#ecf3e7",
          "surface-tint": "#006e2d",
          "surface-dim": "#d5dcd1",
          "on-secondary-fixed-variant": "#653e00",
          "surface-container-highest": "#dde5d9",
          "surface-bright": "#f4fcf0",
          "surface-container-lowest": "#ffffff",
          "tertiary": "#a72d51",
          "on-tertiary": "#ffffff",
          "secondary": "#855300",
          "outline-variant": "#bdcaba",
          "on-tertiary-fixed-variant": "#8a143c",
          "primary-fixed-dim": "#62df7d",
          "surface-container": "#e9f0e5",
          "secondary-container": "#fea619",
          "on-primary": "#ffffff",
          "background": "#f4fcf0",
          "on-tertiary-fixed": "#3f0016",
          "on-error": "#ffffff",
          "error-container": "#ffdad6",
          "on-tertiary-container": "#fffbff",
          "tertiary-fixed-dim": "#ffb2bf",
          "inverse-surface": "#2b322b",
          "surface-variant": "#dde5d9",
          "error": "#ba1a1a",
          "surface": "#f4fcf0",
          "secondary-fixed": "#ffddb8",
          "surface-container-high": "#e3eadf",
          "secondary-fixed-dim": "#ffb95f",
          "on-error-container": "#93000a",
          "on-secondary-fixed": "#2a1700",
          "primary-container": "#00873a",
          "on-primary-container": "#f7fff2",
          "on-secondary-container": "#684000",
          "primary": "#006b2c",
          "on-secondary": "#ffffff",
          "on-surface": "#171d16",
          "outline": "#6e7b6c"
      },
      "borderRadius": {
          "DEFAULT": "0.25rem",
          "lg": "0.5rem",
          "xl": "0.75rem",
          "full": "9999px"
      },
      "spacing": {
          "base": "4px",
          "margin-desktop": "40px",
          "md": "16px",
          "xs": "4px",
          "3xl": "64px",
          "lg": "24px",
          "sm": "8px",
          "xl": "32px",
          "2xl": "48px",
          "gutter": "16px",
          "margin-mobile": "16px"
      },
      "fontFamily": {
          "headline-md": ["Be Vietnam Pro", "sans-serif"],
          "label-md": ["Be Vietnam Pro", "sans-serif"],
          "display-lg-mobile": ["Be Vietnam Pro", "sans-serif"],
          "headline-sm": ["Be Vietnam Pro", "sans-serif"],
          "body-md": ["Be Vietnam Pro", "sans-serif"],
          "label-sm": ["Be Vietnam Pro", "sans-serif"],
          "body-lg": ["Be Vietnam Pro", "sans-serif"],
          "display-lg": ["Be Vietnam Pro", "sans-serif"]
      },
      "fontSize": {
          "headline-md": ["24px", {"lineHeight": "32px", "fontWeight": "600"}],
          "label-md": ["14px", {"lineHeight": "20px", "letterSpacing": "0.01em", "fontWeight": "500"}],
          "display-lg-mobile": ["32px", {"lineHeight": "40px", "letterSpacing": "-0.02em", "fontWeight": "700"}],
          "headline-sm": ["20px", {"lineHeight": "28px", "fontWeight": "600"}],
          "body-md": ["16px", {"lineHeight": "24px", "fontWeight": "400"}],
          "label-sm": ["12px", {"lineHeight": "16px", "letterSpacing": "0.05em", "fontWeight": "600"}],
          "body-lg": ["18px", {"lineHeight": "28px", "fontWeight": "400"}],
          "display-lg": ["48px", {"lineHeight": "56px", "letterSpacing": "-0.02em", "fontWeight": "700"}]
      },
      "keyframes": {
        "float": {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" }
        },
        "float-slow": {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-20px)" }
        },
        "pulse-glow": {
          "0%, 100%": { opacity: "0.5", transform: "scale(1)" },
          "50%": { opacity: "0.8", transform: "scale(1.05)" }
        }
      },
      "animation": {
        "float": "float 3s ease-in-out infinite",
        "float-slow": "float-slow 6s ease-in-out infinite",
        "pulse-glow": "pulse-glow 4s ease-in-out infinite"
      }
    }
  },
  plugins: [
    containerQueries,
  ],
}
