import { cp, lstat, readdir, rm } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

// public/ is the sole release source. Never copy legacy root files into a build.
const source = fileURLToPath(new URL("./public/", import.meta.url));
const destination = fileURLToPath(new URL("./dist/", import.meta.url));

async function verifyReleaseTree(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    const stat = await lstat(path);
    if (stat.isSymbolicLink() || entry.name.startsWith(".")) {
      throw new Error("Hidden files and symlinks are not permitted in public releases");
    }
    if (stat.isDirectory()) await verifyReleaseTree(path);
    else if (!stat.isFile()) throw new Error("Unsupported public release entry");
  }
}

await verifyReleaseTree(source);
await rm(destination, { recursive: true, force: true });
await cp(source, destination, { recursive: true, force: true });
