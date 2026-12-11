import { bindings, defineConfig, defineWorker } from "cf/config";

export default defineConfig({
  worker: defineWorker({
    name: "hsl-gambling",
    entrypoint: "vinext/server/fetch-handler",
    compatibilityDate: "2026-10-01",
    compatibilityFlags: ["nodejs_compat"],
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
    },
    env: {
      ASSETS: bindings.assets(),
      IMAGES: bindings.images(),
      DATABASE: bindings.d1({ name: "hsl-gambling-db", dev: { remote: true }, id: process.env.CLOUDFLARE_DATABASE_ID }),
      COOKIE_PASSWORD: bindings.secret(),
      API_URL: bindings.secret(),
      DIGITRANSIT_URL: bindings.secret()
    },
  }),

});
