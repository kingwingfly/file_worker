import { defineWranglerConfig } from "wrangler/experimental-config";

// Tooling-only config for `cf`'s `cf-wrangler` bundler/dev delegate
// (required for Rust `workers-rs` custom `build.command` and static `assetsDirectory`).
export default defineWranglerConfig({
  build: {
    command: "worker-build --release",
  },
  assetsDirectory: "./static",
  types: {
    generate: false,
  },
});
