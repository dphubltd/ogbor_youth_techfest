// Verifies the Neon Object Storage bucket with the Files SDK.
// Run: node --env-file=.env scripts/neon-storage-smoke.mjs
// Env vars are read from the process environment; none are printed.

import { Files } from "files-sdk";
import { neon } from "files-sdk/neon";

const files = new Files({ adapter: neon({ bucket: "uploads" }) });

const key = `smoke/${Date.now()}.txt`;
const expected =
  "SKILL-UP object storage smoke test — Ogbor Youth Tech Fest progress uploads.";

const uploaded = await files.upload(key, expected, {
  contentType: "text/plain; charset=utf-8",
});
console.log("Uploaded:", key);
if (uploaded?.key) console.log("Upload returned key:", uploaded.key);

const listed = await files.list({ prefix: "smoke/" });
const objects = Array.isArray(listed)
  ? listed
  : (listed?.items ??
    listed?.objects ??
    listed?.keys ??
    listed?.contents ??
    []);
const listedKeys = objects.map((item) =>
  typeof item === "string" ? item : (item?.key ?? item?.Key ?? item?.name),
);
console.log("Bucket listing (smoke prefix):", JSON.stringify(listedKeys));
if (!listedKeys.includes(key)) {
  throw new Error(`Uploaded key ${key} was not found in the bucket listing.`);
}

const downloaded = await files.download(key);
const contents =
  typeof downloaded?.text === "function"
    ? await downloaded.text()
    : new TextDecoder().decode(new Uint8Array(await downloaded.arrayBuffer()));

console.log("Downloaded contents:", contents);
if (contents !== expected) {
  throw new Error("Downloaded contents do not match what was uploaded.");
}

console.log("NEON OBJECT STORAGE SMOKE TEST PASSED");

// Leave the bucket clean: remove every object created under the smoke prefix.
for (const item of objects) {
  const itemKey = typeof item === "string" ? item : item?.key;
  if (itemKey && itemKey.startsWith("smoke/")) {
    await files.delete(itemKey);
  }
}
console.log("Smoke-test objects removed from the bucket.");
