// Tailwind runs through PostCSS for both `next dev` (Turbopack) and
// `next build --webpack` (the production build, see package.json).
const config = {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};

export default config;
