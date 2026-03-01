
import { createApp } from "./app.js";
import { connectDB } from "./config/db.js";
import { env } from "./config/env.js";

async function main() {
  await connectDB();
  const app = createApp();
  app.listen(env.PORT, () => console.log(`🚀 API running on :${env.PORT}`));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});