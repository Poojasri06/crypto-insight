import { build as esbuild } from "esbuild";
import { build as viteBuild } from "vite";
import { rm, readFile } from "fs/promises";
import path from "path";
import fs from "fs";

// server deps to bundle to reduce openat(2) syscalls
// which helps cold start times
const allowlist = [
  "@google/generative-ai",
  "axios",
  "connect-pg-simple",
  "cors",
  "date-fns",
  "drizzle-orm",
  "drizzle-zod",
  "express",
  "express-rate-limit",
  "express-session",
  "jsonwebtoken",
  "memorystore",
  "multer",
  "nanoid",
  "nodemailer",
  "openai",
  "passport",
  "passport-local",
  "pg",
  "stripe",
  "uuid",
  "ws",
  "xlsx",
  "zod",
  "zod-validation-error",
];

async function buildAll() {
  await rm("dist", { recursive: true, force: true });

  console.log("building client...");
  await viteBuild();

  console.log("building server...");
  const pkg = JSON.parse(await readFile("package.json", "utf-8"));
  const allDeps = [
    ...Object.keys(pkg.dependencies || {}),
    ...Object.keys(pkg.devDependencies || {}),
  ];
  const externals = allDeps.filter((dep) => !allowlist.includes(dep));

  // plugin to resolve imports that use the `@shared/*` alias used across the repo
  const aliasPlugin = {
    name: "alias-plugin",
    setup(build: any) {
      build.onResolve({ filter: /^@shared(?:\/.*)?$/ }, (args: any) => {
        const rel = args.path === "@shared" ? "." : args.path.replace(/^@shared\//, "");
        const base = path.resolve(process.cwd(), "shared", rel);
        // If the path already has an extension, return it directly if it exists
        if (path.extname(base)) {
          if (fs.existsSync(base)) return { path: base };
        } else {
          // try common extensions
          const exts = [".ts", ".tsx", ".js", ".mjs", ".cjs"];
          for (const ext of exts) {
            const p = base + ext;
            if (fs.existsSync(p)) return { path: p };
          }
        }
        // fallback to the base path (esbuild will try adding extensions)
        return { path: base };
      });
    },
  };

  await esbuild({
    entryPoints: ["server/index.ts"],
    platform: "node",
    bundle: true,
    format: "cjs",
    outfile: "dist/index.cjs",
    define: {
      "process.env.NODE_ENV": '"production"',
    },
    minify: true,
    external: externals,
    plugins: [aliasPlugin],
    logLevel: "info",
  });
}

buildAll().catch((err) => {
  console.error(err);
  process.exit(1);
});
