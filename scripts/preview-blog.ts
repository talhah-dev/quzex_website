import mongoose from "mongoose";
import { generateAndSaveBlogPost } from "../src/lib/blog-generator";

async function main() {
  mongoose.set("autoIndex", false);
  mongoose.set("autoCreate", false);
  const result = await generateAndSaveBlogPost({ preview: true, topic: process.argv[2] });
  console.log(JSON.stringify(result, null, 2));
  if (!result.success) process.exitCode = 1;
}

main().finally(() => mongoose.disconnect());
