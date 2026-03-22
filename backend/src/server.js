import app from "./app.js";
import { env } from "./config/env.js";
import { connectDatabase } from "./db/database.js";

await connectDatabase();

app.listen(env.port, () => {
  console.log(`Career AI API listening on http://localhost:${env.port}`);
});
