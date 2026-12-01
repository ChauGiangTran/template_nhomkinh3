import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { viteStaticCopy } from "vite-plugin-static-copy";

const TEMPLATE_ID = "6afd11aa99479cdc094402e6";

export default defineConfig(({ command }) => ({
  base: command === "build" ? `/${TEMPLATE_ID}/` : "/",
  plugins: [
    react(),
    viteStaticCopy({
      targets: [
        {
          src: "static/manifest.xml",
          dest: ".",
        },
        {
          src: "static/vite.svg",
          dest: ".",
        },
        {
          src: "static/logo_pdteam2.png",
          dest: ".",
        },
      ],
    }),
  ],
  build: {
    outDir: "dist",
    assetsDir: "assets",
    rollupOptions: {
      output: {
        entryFileNames: "assets/[name].[hash].js",
        chunkFileNames: "assets/[name].[hash].js",
        assetFileNames: "assets/[name].[hash][extname]",
      },
    },
  },
}));
