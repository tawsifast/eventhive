import app from "./app";
import config from "./config";
import { initDB } from "./db";

const main = async () => {
  await initDB();
  app.listen(config.port, () => {
    console.log(`EventHive server listening on port ${config.port}`);
  });
};

main().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
