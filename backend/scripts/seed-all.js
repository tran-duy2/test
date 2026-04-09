import { fileURLToPath } from "url";
import { seedAccounts } from "./seed-accounts.js";
import { seedFoundation } from "./seed-foundation.js";
import { seedSampleData } from "./seed-sample-data.js";
import { runSeed } from "./seed-utils.js";

function resolveSeedMode() {
  const cliMode = process.argv[2];
  const envMode = process.env.SEED_MODE;
  const normalized = String(cliMode || envMode || "full").trim().toLowerCase();

  if (["accounts", "foundation", "full"].includes(normalized)) {
    return normalized;
  }

  throw new Error(`Unsupported seed mode: ${normalized}. Allowed values: accounts, foundation, full.`);
}

async function seedAll() {
  const mode = resolveSeedMode();
  console.log(`Running seed mode: ${mode}`);

  if (mode === "accounts") {
    await seedAccounts();
    return;
  }

  if (mode === "foundation") {
    await seedFoundation();
    return;
  }

  await seedSampleData();
}

export { seedAll };

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await runSeed(seedAll, { label: "Seed all" });
}
