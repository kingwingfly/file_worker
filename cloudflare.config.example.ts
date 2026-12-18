import { bindings, defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "file-worker",
    entrypoint: "./build/worker/shim.mjs",
    compatibilityDate: "2026-08-01",

    // Disable *.workers.dev and versioned preview URLs. With no `domains` or
    // fetch `triggers` declared here, omitting `workersDev` defaults to true
    // and `cf deploy` would re-enable the .workers.dev subdomain on every
    // deploy — bypassing Cloudflare Access policies scoped to the custom domain.
    workersDev: false,
    previewUrls: false,

    assets: {
      runWorkerFirst: ["/api/*", "/admin/api/*"],
    },

    env: {
      FILE_BUCKET: bindings.r2({ name: "your-bucket-name" }), // replace with your R2 bucket name
      DB: bindings.d1({ id: "<database_id>", name: "<database_name>" }),
      JWKS_CACHE: bindings.kv({ id: "<id>" }),
      ASSETS: bindings.assets(),

      // HMAC key for signing identity cookies (clip ownership, like de-duplication).
      //
      // A Worker secret, set once with:
      //
      //   npx cf workers secrets update IDENTITY_SECRET --worker file-worker --type secret_text --text "$(openssl rand -base64 32)"
      //
      // Listing it here is what keeps the dependency visible next to R2/D1/KV while
      // the value stays out of git — and `cf deploy` refuses to ship a Worker
      // that does not have it, instead of letting every clip, like and report route
      // 500 at runtime. The name must stay IDENTITY_SECRET: it is what
      // `ctx.secret("IDENTITY_SECRET")` in src/lib.rs looks up.
      //
      // For `cf dev`, put IDENTITY_SECRET in `.dev.vars` (gitignored) instead.
      IDENTITY_SECRET: bindings.secret(),

      // Cloudflare Access configuration — set these before deploy
      CF_ACCESS_TEAM_DOMAIN: bindings.text("<name>.cloudflareaccess.com"),
      CF_ACCESS_AUD: bindings.text("<CF_ACCESS_AUD>"),
    },
  },
});
