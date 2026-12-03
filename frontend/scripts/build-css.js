const fs = require("fs");
const path = require("path");
const s = require("@tailwindcss/node");
const { Scanner } = require("@tailwindcss/oxide");

async function buildCss() {
  const rootDir = path.resolve(__dirname, "..");
  const inputPath = path.resolve(rootDir, "src/app/globals.css");
  const outputPath = path.resolve(rootDir, "src/app/compiled-tailwind.css");
  const inputCss = fs.readFileSync(inputPath, "utf-8");

  const compiler = await s.compile(inputCss, {
    from: inputPath,
    base: path.dirname(inputPath),
    shouldRewriteUrls: true,
    onDependency: () => {},
    polyfills: s.Polyfills.All,
  });

  const scanner = new Scanner({
    sources: [
      { base: path.resolve(rootDir, "src"), pattern: "**/*", negated: false },
    ],
  });

  const candidates = scanner.scan();
  const css = compiler.build(candidates);
  fs.writeFileSync(outputPath, css);
  console.log(`[build-css] Compiled ${candidates.length} Tailwind utility classes (${css.length} bytes) to src/app/compiled-tailwind.css`);
}

buildCss().catch((err) => {
  console.error("[build-css] Error compiling Tailwind:", err);
  process.exit(1);
});
