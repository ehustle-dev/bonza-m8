import { defineConfig } from "vite";
import { resolve } from "path";

export default defineConfig({
  base: "./",
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, "index.html"),
        menu: resolve(__dirname, "menu.html"),
        services: resolve(__dirname, "services.html"),
        catering: resolve(__dirname, "catering.html"),
        locations: resolve(__dirname, "locations.html"),
        story: resolve(__dirname, "story.html"),
        franchise: resolve(__dirname, "franchise.html"),
        contact: resolve(__dirname, "contact.html"),
        privacy: resolve(__dirname, "privacy.html"),
        notfound: resolve(__dirname, "404.html"),
      },
    },
  },
});
