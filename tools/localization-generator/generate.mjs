#!/usr/bin/env node
import fs from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import ts from "typescript";

const ROOT = process.cwd();
const SRC_ROOT = path.join(ROOT, "src");
const PAGES_ROOT = path.join(SRC_ROOT, "pages");
const OUTPUT_ROOT = path.join(ROOT, "localization-output");
const MODEL = process.env.OPENROUTER_MODEL || "openrouter/free";
const API_URL = "https://openrouter.ai/api/v1/chat/completions";
const EXTRACT_ONLY = process.argv.includes("--extract-only");
const EXTENSIONS = [".tsx", ".ts", ".jsx", ".js", ".mjs"];
const UI_PROPS = new Set(["aria-label", "alt", "title", "placeholder", "label", "description", "emptylabel", "emptytext", "confirmtext", "canceltext", "tooltip"]);
const UI_OBJECT_KEYS = new Set(["label", "title", "subtitle", "description", "placeholder", "emptyLabel", "emptyText", "addLabel", "confirmText", "cancelText", "message", "successMessage", "errorMessage", "helperText", "tooltip"]);
const UI_CALLS = /^(localize|t|toast\.(success|error|warning|info|message)|alert|confirm|window\.(alert|confirm)|formatMessage)$/;

function normalize(value) {
  return String(value ?? "").replace(/\s+/g, " ").trim();
}
function hasArabic(value) {
  return /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/u.test(value);
}
function looksLikeUiEnglish(value) {
  if (!/[A-Za-z]/.test(value) || /^(https?:\/\/|\/|#)/i.test(value) || /^[a-z0-9_-]+$/i.test(value)) return false;
  return /\s/.test(value) || /^[A-Z][A-Za-z0-9]*(?:[ -][A-Za-z0-9]+)*[.!?…:]?$/.test(value);
}
function getPropertyName(node) {
  if (!node) return "";
  if (ts.isIdentifier(node) || ts.isStringLiteral(node)) return node.text.toLowerCase();
  return "";
}
function callName(node) {
  if (!node) return "";
  if (ts.isIdentifier(node)) return node.text;
  if (ts.isPropertyAccessExpression(node)) return callName(node.expression) + "." + node.name.text;
  return "";
}
function templateText(node) {
  if (ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
  if (!ts.isTemplateExpression(node)) return "";
  let result = node.head.text;
  node.templateSpans.forEach((span, index) => { result += "{{" + index + "}}" + span.literal.text; });
  return result;
}

async function extractFromFile(filePath) {
  const text = await fs.readFile(filePath, "utf8");
  const ext = path.extname(filePath).toLowerCase();
  const kind = ext === ".tsx" ? ts.ScriptKind.TSX : ext === ".jsx" ? ts.ScriptKind.JSX : ts.ScriptKind.TS;
  const source = ts.createSourceFile(filePath, text, ts.ScriptTarget.Latest, true, kind);
  const found = new Set();
  const add = (raw) => {
    const value = normalize(raw);
    if (value.length < 2 || value.length > 500) return;
    if (/^[\s\d.,:;!?()[\]{}\-–—+*/\\|_]+$/.test(value)) return;
    found.add(value);
  };

  const visit = (node) => {
    if (ts.isJsxText(node)) add(node.getText(source));

    if (ts.isJsxAttribute(node)) {
      const attrName = node.name.getText(source).toLowerCase();
      if (node.initializer && UI_PROPS.has(attrName)) {
        if (ts.isStringLiteral(node.initializer)) add(node.initializer.text);
        else if (ts.isJsxExpression(node.initializer) && node.initializer.expression) {
          const expr = node.initializer.expression;
          if (ts.isStringLiteral(expr) || ts.isNoSubstitutionTemplateLiteral(expr)) add(templateText(expr));
        }
      }
    }

    if (ts.isCallExpression(node) && UI_CALLS.test(callName(node.expression))) {
      const first = node.arguments[0];
      if (first && (ts.isStringLiteral(first) || ts.isNoSubstitutionTemplateLiteral(first) || ts.isTemplateExpression(first))) add(templateText(first));
    }

    if (ts.isNewExpression(node) && callName(node.expression) === "Error") {
      const first = node.arguments?.[0];
      if (first && (ts.isStringLiteral(first) || ts.isNoSubstitutionTemplateLiteral(first) || ts.isTemplateExpression(first))) add(templateText(first));
    }

    if (ts.isPropertyAssignment(node) && UI_OBJECT_KEYS.has(getPropertyName(node.name))) {
      const value = node.initializer;
      if (ts.isStringLiteral(value) || ts.isNoSubstitutionTemplateLiteral(value)) add(templateText(value));
    }

    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
      const value = node.text;
      const parent = node.parent;
      const isImportPath = (ts.isImportDeclaration(parent) || ts.isExportDeclaration(parent)) && parent.moduleSpecifier === node;
      const isJsxExpression = ts.isJsxExpression(parent);
      const isUiProperty = ts.isPropertyAssignment(parent) && UI_OBJECT_KEYS.has(getPropertyName(parent.name));
      const isUiCall = ts.isCallExpression(parent) && UI_CALLS.test(callName(parent.expression));
      const isErrorMessage = ts.isNewExpression(parent) && callName(parent.expression) === "Error";
      const isArrayLabel = ts.isArrayLiteralExpression(parent) && looksLikeUiEnglish(value);
      if (!isImportPath && (hasArabic(value) || isJsxExpression || isUiProperty || isUiCall || isErrorMessage || isArrayLabel)) add(value);
    }

    if (ts.isTemplateExpression(node) && ts.isCallExpression(node.parent) && UI_CALLS.test(callName(node.parent.expression))) add(templateText(node));
    ts.forEachChild(node, visit);
  };

  visit(source);
  return found;
}

async function resolveImport(fromFile, specifier) {
  let candidate;
  if (specifier.startsWith("@/")) candidate = path.resolve(SRC_ROOT, specifier.slice(2));
  else if (specifier.startsWith(".")) candidate = path.resolve(path.dirname(fromFile), specifier);
  else return null;

  const relative = path.relative(SRC_ROOT, candidate).replaceAll("\\", "/");
  if (relative.startsWith("../")) return null;
  const allowed = (relative.startsWith("components/") && !relative.startsWith("components/ui/")) || relative.startsWith("lib/labels");
  if (!allowed) return null;

  const candidates = path.extname(candidate)
    ? [candidate]
    : [candidate, ...EXTENSIONS.map((ext) => candidate + ext), ...EXTENSIONS.map((ext) => path.join(candidate, "index" + ext))];

  for (const file of candidates) {
    try { if ((await fs.stat(file)).isFile()) return file; } catch {}
  }
  return null;
}

async function collectPageFiles(pageDir) {
  const queue = [];
  const seen = new Set();

  async function walk(dir) {
    for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) await walk(full);
      else if (/\.(jsx?|tsx?)$/i.test(entry.name)) queue.push(full);
    }
  }
  await walk(pageDir);

  while (queue.length) {
    const file = queue.pop();
    if (seen.has(file)) continue;
    seen.add(file);
    const text = await fs.readFile(file, "utf8");
    const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true,
      path.extname(file).toLowerCase() === ".tsx" ? ts.ScriptKind.TSX :
      path.extname(file).toLowerCase() === ".jsx" ? ts.ScriptKind.JSX : ts.ScriptKind.TS);
    const imports = [];
    const visit = (node) => {
      if ((ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) imports.push(node.moduleSpecifier.text);
      ts.forEachChild(node, visit);
    };
    visit(source);
    for (const specifier of imports) {
      const resolved = await resolveImport(file, specifier);
      if (resolved && !seen.has(resolved)) queue.push(resolved);
    }
  }
  return [...seen];
}

function pageResourceName(folderName) {
  const words = folderName.replace(/([a-z0-9])([A-Z])/g, "$1 $2").split(/[^A-Za-z0-9]+/).filter(Boolean);
  return "Page" + words.map((word) => word[0].toUpperCase() + word.slice(1)).join("");
}

function parseJsonResponse(raw) {
  const cleaned = String(raw || "")
    .replace(/^\uFEFF/, "")
    .replace(/^\s*```(?:json)?\s*/i, "")
    .replace(/\s*```\s*$/, "")
    .trim();

  try { return JSON.parse(cleaned); } catch {}
  const first = cleaned.indexOf("{");
  const last = cleaned.lastIndexOf("}");
  if (first >= 0 && last > first) {
    try { return JSON.parse(cleaned.slice(first, last + 1)); } catch {}
  }
  throw new Error("Could not parse model output as JSON.");
}

async function translateBatch(entries, apiKey) {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Authorization": "Bearer " + apiKey,
      "Content-Type": "application/json",
      "HTTP-Referer": "https://github.com/alimohamedwork20-wq/Dental_Clinic",
      "X-Title": "Dental Clinic Localization Generator"
    },
    body: JSON.stringify({
      model: MODEL,
      temperature: 0.1,
      max_tokens: 6000,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: [
          "You translate user-interface strings for a dental clinic management application.",
          "Return exactly one valid JSON object and nothing else, with this shape: {\"translations\":[{\"id\":\"...\",\"ar\":\"...\",\"en\":\"...\"}]}.",
          "The translations array must contain exactly one item for every input id.",
          "Translate naturally and concisely into Modern Standard Arabic and clear English.",
          "If a source is already Arabic or English, preserve it naturally in that language.",
          "Preserve placeholders such as {{0}}, {name}, %s, and numbers exactly; do not invent placeholders.",
          "Do not use Markdown fences, explanations, comments, or trailing commas."
        ].join(" ") },
        { role: "user", content: JSON.stringify({ pageStrings: entries.map((entry) => ({ id: entry.id, source: entry.text })) }) }
      ]
    })
  });

  if (!response.ok) {
    const details = await response.text();
    throw new Error("OpenRouter request failed (" + response.status + "): " + details.slice(0, 1200));
  }

  const payload = await response.json();
  const choice = payload.choices && payload.choices[0] ? payload.choices[0] : {};
  const message = choice.message || {};
  let responseContent = message.content || "";
  if (Array.isArray(responseContent)) {
    responseContent = responseContent.map((part) => part.text || "").join("");
  }
  if (typeof responseContent !== "string" || !responseContent.trim()) {
    throw new Error(
      "OpenRouter returned empty content. Model: " + (payload.model || MODEL) +
      "; finish_reason: " + (choice.finish_reason || "unknown")
    );
  }

  let parsed;
  try {
    parsed = parseJsonResponse(responseContent);
  } catch {
    throw new Error(
      "OpenRouter returned malformed or truncated JSON. Model: " + (payload.model || MODEL) +
      "; provider: " + (payload.provider || "unknown") +
      "; finish_reason: " + (choice.finish_reason || "unknown") +
      "; response preview: " + responseContent.slice(0, 500).replace(/\s+/g, " ")
    );
  }

  if (!Array.isArray(parsed.translations)) {
    throw new Error("JSON response is missing the translations array. Model: " + (payload.model || MODEL));
  }

  const result = new Map();
  for (const item of parsed.translations) {
    if (item && typeof item.id === "string" && typeof item.ar === "string" && typeof item.en === "string") {
      result.set(item.id, { ar: normalize(item.ar), en: normalize(item.en) });
    }
  }

  const missing = entries.filter((entry) => !result.has(entry.id));
  if (missing.length) {
    throw new Error("Model omitted " + missing.length + " translation(s). First missing id: " + missing[0].id);
  }
  return result;
}

async function translateBatchResilient(entries, apiKey) {
  try {
    return await translateBatch(entries, apiKey);
  } catch (error) {
    if (entries.length <= 5) throw error;
    const midpoint = Math.ceil(entries.length / 2);
    console.warn(
      "Batch of " + entries.length + " strings failed; retrying as " +
      midpoint + " + " + (entries.length - midpoint) + ". Reason: " + error.message
    );
    const left = await translateBatchResilient(entries.slice(0, midpoint), apiKey);
    const right = await translateBatchResilient(entries.slice(midpoint), apiKey);
    return new Map([...left, ...right]);
  }
}

async function main() {
  try { await fs.access(PAGES_ROOT); }
  catch { throw new Error("Could not find src/pages. Run this command from the frontend project root."); }

  const pageEntries = (await fs.readdir(PAGES_ROOT, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory())
    .sort((a, b) => a.name.localeCompare(b.name));
  if (!pageEntries.length) throw new Error("No page folders were found inside src/pages.");

  const pageData = [];
  const allTexts = new Set();

  for (const entry of pageEntries) {
    const pageDir = path.join(PAGES_ROOT, entry.name);
    const files = await collectPageFiles(pageDir);
    const pageTexts = new Set();
    for (const file of files) {
      for (const value of await extractFromFile(file)) {
        pageTexts.add(value);
        allTexts.add(value);
      }
    }
    pageData.push({
      folder: entry.name,
      resource: pageResourceName(entry.name),
      files: files.map((file) => path.relative(ROOT, file).replaceAll("\\", "/")),
      texts: [...pageTexts].sort((a, b) => a.localeCompare(b)),
    });
  }

  const uniqueTexts = [...allTexts].sort((a, b) => a.localeCompare(b));
  if (!uniqueTexts.length) throw new Error("No UI strings were detected. Check the src/pages folder.");
  console.log("Found " + pageData.length + " page folders and " + uniqueTexts.length + " unique UI strings.");

  const translations = new Map();
  const cachePath = path.join(OUTPUT_ROOT, ".translation-cache.json");
  if (!EXTRACT_ONLY) {
    try {
      const cached = JSON.parse(await fs.readFile(cachePath, "utf8"));
      for (const [source, value] of Object.entries(cached)) {
        if (value && typeof value.ar === "string" && typeof value.en === "string") {
          translations.set(source, value);
        }
      }
      if (translations.size) console.log("Reusing " + translations.size + " cached translations.");
    } catch {}
  }

  if (EXTRACT_ONLY) {
    for (const text of uniqueTexts) translations.set(text, { ar: text, en: text });
    console.warn("Extract-only mode: both cultures contain the source text; no translation was performed.");
  } else {
    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) throw new Error("OPENROUTER_API_KEY is missing. Create an API key at https://openrouter.ai/keys, set it before running, or use --extract-only to test extraction without translating.");
    const batchSize = 35;
    await fs.mkdir(OUTPUT_ROOT, { recursive: true });
    for (let index = 0; index < uniqueTexts.length; index += batchSize) {
      const batch = uniqueTexts.slice(index, index + batchSize).map((text, offset) => ({ id: String(index + offset), text }));
      const pendingBatch = batch.filter((item) => !translations.has(item.text));
      if (pendingBatch.length) {
        const translated = await translateBatchResilient(pendingBatch, apiKey);
        for (const item of pendingBatch) {
          const value = translated.get(item.id);
          if (!value || !value.ar || !value.en) throw new Error("Missing translation for: " + item.text);
          translations.set(item.text, value);
        }
        const cacheObject = Object.fromEntries(translations);
        await fs.writeFile(cachePath, JSON.stringify(cacheObject, null, 2) + "\\n", "utf8");
      }
      console.log("Translated " + Math.min(index + batchSize, uniqueTexts.length) + "/" + uniqueTexts.length +
        (pendingBatch.length ? "" : " (cached)"));
    }
  }

  for (const page of pageData) {
    const arTexts = {};
    const enTexts = {};
    for (const source of page.texts) {
      const value = translations.get(source);
      if (value) { arTexts[source] = value.ar; enTexts[source] = value.en; }
    }
    const outputDir = path.join(OUTPUT_ROOT, page.resource);
    await fs.mkdir(outputDir, { recursive: true });
    await fs.writeFile(path.join(outputDir, "ar.json"), JSON.stringify({ culture: "ar", texts: arTexts }, null, 2) + "\n", "utf8");
    await fs.writeFile(path.join(outputDir, "en.json"), JSON.stringify({ culture: "en", texts: enTexts }, null, 2) + "\n", "utf8");
    console.log("Created " + path.relative(ROOT, outputDir) + " (" + page.texts.length + " strings; " + page.files.length + " source files scanned)");
  }

  console.log("\nDone. Copy the generated Page* folders into your ABP Localization resource folders.");
  console.log("Output: " + path.relative(ROOT, OUTPUT_ROOT));
}

main().catch((error) => {
  console.error("\nLocalization generation failed:");
  console.error(error.message || error);
  process.exitCode = 1;
});
