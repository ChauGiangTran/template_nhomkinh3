import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { viteStaticCopy } from "vite-plugin-static-copy";

const TEMPLATE_ID = "6afd11aa99479cdc094402e6";

export default defineConfig({
  base: "/",
  plugins: [
    react(),
    viteStaticCopy({
      targets: [
        {
          src: "static/manifest.xml",
          dest: TEMPLATE_ID,
        },
        {
          src: "static/vite.svg",
          dest: TEMPLATE_ID,
        },
        {
          src: "static/logo_pdteam2.png",
          dest: TEMPLATE_ID,
        },
      ],
    }),
  ],
  build: {
    outDir: "dist",
    assetsDir: `${TEMPLATE_ID}/assets`,
    rollupOptions: {
      output: {
        entryFileNames: `${TEMPLATE_ID}/assets/[name].[hash].js`,
        chunkFileNames: `${TEMPLATE_ID}/assets/[name].[hash].js`,
        assetFileNames: `${TEMPLATE_ID}/assets/[name].[hash][extname]`,
      },
    },
  },
});
