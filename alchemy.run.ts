import { Stack } from "alchemy";
import { providers, state, Worker } from "alchemy/Cloudflare";

export default Stack(
  "alchemy-wsa-repro",
  {
    providers: providers(),
    state: state(),
  },
  Worker("Worker", {
    compatibility: {
      date: "2026-07-11",
      flags: ["nodejs_compat"],
    },
    dev: {
      port: 14337,
      strictPort: true,
    },
    main: "./src/index.ts",
    name: "alchemy-wsa-repro",
    workersDev: true,
  })
);
