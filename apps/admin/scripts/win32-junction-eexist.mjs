import fs from "node:fs";

// On POSIX, symlink(target, existingDir) fails with EEXIST, which Next.js's
// standalone file tracer ignores when an inner file already created the
// directory. On Windows, libuv's junction fallback throws EPERM when linkPath
// already exists as a directory. Normalize that case to EEXIST.
if (process.platform === "win32") {
  const originalSymlink = fs.promises.symlink.bind(fs.promises);
  fs.promises.symlink = async function patchedSymlink(target, linkPath, type) {
    try {
      return await originalSymlink(target, linkPath, type);
    } catch (error) {
      if (
        type === "junction" &&
        error &&
        typeof error === "object" &&
        "code" in error &&
        error.code === "EPERM"
      ) {
        const existing = await fs.promises.lstat(linkPath).catch(() => null);
        if (existing) {
          error.code = "EEXIST";
        }
      }
      throw error;
    }
  };
}
