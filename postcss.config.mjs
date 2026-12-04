export default {
  plugins: process.env.AIFAMILY_RUNTIME === "workers" ? { "@tailwindcss/postcss": {} } : {},
};
