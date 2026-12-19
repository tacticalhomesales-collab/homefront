import { readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

function collect(dir, files = []) {
	for (const name of readdirSync(dir)) {
		const path = join(dir, name);
		if (statSync(path).isDirectory()) collect(path, files);
		else if (name.endsWith(".test.ts")) files.push(path);
	}
	return files;
}

const files = collect("lib").sort();
if (files.length === 0) {
	console.error("No test files found");
	process.exit(1);
}

let failed = 0;
for (const file of files) {
	const result = spawnSync("npx", ["tsx", file], { stdio: "inherit" });
	if (result.status !== 0) {
		failed += 1;
		console.error(`FAILED ${file}`);
	}
}

if (failed) {
	console.error(`${failed} test file(s) failed`);
	process.exit(1);
}

console.log(`All ${files.length} test files passed`);
