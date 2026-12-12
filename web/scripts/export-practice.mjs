import { build } from "vite";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

// Export just the practice component, without the hub, sign-in or robot client.
const read = (p) => readFileSync(p, "utf8");
const out = await build({
	configFile: false,
	plugins: [svelte()],
	build: {
		write: false,
		lib: {
			entry: resolve("scripts/practice-entry.mjs"),
			name: "Drive",
			formats: ["iife"],
		},
		minify: "esbuild",
		cssCodeSplit: false,
		target: "es2020",
	},
});
const files = (Array.isArray(out) ? out[0] : out).output;
const css = files.find((x) => x.fileName.endsWith(".css"))?.source;
const js = files.find((x) => x.type === "chunk")?.code;
if (!css || !js) throw new Error("Missing practice assets");
const escape = (s) =>
	s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'none'; base-uri 'none'; form-action 'none'">
<title>Driving practice · MORPH lesson prototype</title>
<style>body{margin:0 auto;background:#ebf2f3;padding:clamp(8px,4vw,52px) 8px;max-width:864px;color:#153545;font:14px/1.5 system-ui,sans-serif}main{border-radius:18px;overflow:hidden;box-shadow:0 14px 42px #15354514}body>details{font-size:12px;padding:14px;overflow-wrap:anywhere;color:#49616d}body>details summary{cursor:pointer}pre{white-space:pre-wrap}a{color:#086e64}button{font-family:inherit}${css}</style></head>
<body><main><noscript>Open this file in a browser with JavaScript enabled to practice.</noscript></main>
<details><summary>About this independent prototype · Source and licenses</summary>
<p>Adapted from <a href="https://github.com/oss-slu/MORPH">MORPH</a> by adding offline driving practice on December 12, 2026. <a href="https://github.com/breitbarth/MORPH/tree/feature/browser-driving-practice">View the source</a>. The activity models one square per move and one quarter turn per rotation. It does not measure real motor performance or record course credit.</p>
<pre>${escape(read("../LICENSE"))}\n\nSvelte\n${escape(read("node_modules/svelte/LICENSE.md"))}</pre></details>
<script>${js.replace(/<\/script/gi, "<\\/script")}</script></body></html>`;
mkdirSync("build", { recursive: true });
writeFileSync("build/MORPH-Driving-Practice.html", html);
