import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import tailwind from "@tailwindcss/postcss";

const path = (file) => fileURLToPath(new URL(file, import.meta.url));

export default defineConfig({
  resolve: { alias: {
    "@": path("./src"),
    "next/dynamic": path("./edge/dynamic.tsx"),
    "next/link": path("./edge/link.tsx"),
    "next/image": path("./edge/image.tsx"),
    "next/navigation": path("./edge/navigation.ts"),
  } },
  css: { postcss: { plugins: [tailwind()] } },
  build: {
    outDir: ".edge-static",
    manifest: true,
    rollupOptions: { input: path("./edge/browser.tsx") },
  },
  ssr: { noExternal: ["lucide-react"] },
});
