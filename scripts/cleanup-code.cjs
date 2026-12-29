const fs = require("fs");
const path = require("path");
const root = path.resolve(__dirname, "..");
const typescriptPath = require.resolve("typescript", {
  paths: [path.join(root, "client")],
});
const ts = require(typescriptPath);
const ignoredDirectories = new Set(["node_modules", "dist", ".git", ".copilot"]);
const codeExtensions = new Set([
  ".ts",
  ".tsx",
  ".js",
  ".jsx",
  ".cjs",
  ".mjs",
  ".css",
  ".html",
  ".sql",
]);

function walk(directory, files = []) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (ignoredDirectories.has(entry.name)) continue;
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) walk(fullPath, files);
    else if (codeExtensions.has(path.extname(entry.name).toLowerCase())) files.push(fullPath);
  }
  return files;
}

function resolveTargets(args) {
  if (args.length === 0) return walk(root);
  const files = [];
  for (const argument of args) {
    const resolved = path.resolve(root, argument);
    if (!fs.existsSync(resolved)) {
      throw new Error(`Path tidak ditemukan: ${argument}`);
    }
    const stat = fs.statSync(resolved);
    if (stat.isDirectory()) files.push(...walk(resolved));
    else if (codeExtensions.has(path.extname(resolved).toLowerCase())) files.push(resolved);
    else throw new Error(`Ekstensi tidak didukung: ${argument}`);
  }
  return [...new Set(files)];
}

function removeRanges(text, ranges) {
  let result = text;
  for (const range of [...ranges].sort((a, b) => b.start - a.start)) {
    result = result.slice(0, range.start) + result.slice(range.end);
  }
  return result;
}

function removeTsComments(text, fileName) {
  const extension = path.extname(fileName).toLowerCase();
  const jsx = extension === ".tsx" || extension === ".jsx";
  const kind = jsx
    ? ts.ScriptKind.JSX
    : extension === ".js" || extension === ".cjs" || extension === ".mjs"
      ? ts.ScriptKind.JS
      : ts.ScriptKind.TS;
  const source = ts.createSourceFile(fileName, text, ts.ScriptTarget.Latest, true, kind);
  const ranges = [];
  const jsxTextRanges = [];
  const jsxCommentRanges = [];
  const visit = (node) => {
    if (ts.isJsxText(node)) {
      jsxTextRanges.push({ start: node.getFullStart(), end: node.end });
    }
    if (ts.isJsxExpression(node) && node.expression?.kind === ts.SyntaxKind.JsxEmptyExpression) {
      const start = node.getStart();
      const slice = text.slice(start, node.end);
      const commentStart = slice.indexOf("/*");
      const commentEnd = slice.indexOf("*/", commentStart);
      if (commentStart >= 0 && commentEnd >= 0) {
        const lineStart = text.lastIndexOf("\n", start - 1) + 1;
        const lineEnd = text.indexOf("\n", node.end);
        const before = text.slice(lineStart, start);
        const after = text.slice(node.end, lineEnd === -1 ? text.length : lineEnd);
        if (/^[\t ]*$/.test(before) && /^[\t ]*$/.test(after)) {
          jsxCommentRanges.push({
            start: lineStart,
            end: lineEnd === -1 ? text.length : lineEnd + 1,
          });
        } else {
          jsxCommentRanges.push({ start, end: node.end });
        }
      } else if (slice === "{}") {
        const lineStart = text.lastIndexOf("\n", start - 1) + 1;
        const lineEnd = text.indexOf("\n", node.end);
        const before = text.slice(lineStart, start);
        const after = text.slice(node.end, lineEnd === -1 ? text.length : lineEnd);
        if (/^[\t ]*$/.test(before) && /^[\t ]*$/.test(after)) {
          jsxCommentRanges.push({
            start: lineStart,
            end: lineEnd === -1 ? text.length : lineEnd + 1,
          });
        } else {
          jsxCommentRanges.push({ start, end: node.end });
        }
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(source);

  const scanner = ts.createScanner(
    ts.ScriptTarget.Latest,
    false,
    jsx ? ts.LanguageVariant.JSX : ts.LanguageVariant.Standard,
    text
  );
  while (true) {
    const token = scanner.scan();
    if (token === ts.SyntaxKind.EndOfFileToken) break;
    if (
      token === ts.SyntaxKind.SingleLineCommentTrivia ||
      token === ts.SyntaxKind.MultiLineCommentTrivia
    ) {
      const start = scanner.getTokenPos();
      const end = scanner.getTextPos();
      const insideJsxText = jsxTextRanges.some(
        (range) => start >= range.start && end <= range.end
      );
      if (!insideJsxText) ranges.push({ start, end });
    }
  }
  ranges.push(...jsxCommentRanges);
  return removeRanges(text, ranges);
}

function removeCssComments(text) {
  const ranges = [];
  let state = "code";
  let quote = "";
  let start = -1;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const next = text[i + 1];
    if (state === "code") {
      if (char === "'" || char === '"') {
        state = "string";
        quote = char;
      } else if (char === "/" && next === "*") {
        state = "comment";
        start = i;
        i++;
      }
    } else if (state === "string") {
      if (char === "\\") i++;
      else if (char === quote) state = "code";
    } else if (char === "*" && next === "/") {
      ranges.push({ start, end: i + 2 });
      state = "code";
      i++;
    }
  }
  return removeRanges(text, ranges);
}

function removeHtmlComments(text) {
  const ranges = [];
  let index = 0;
  while ((index = text.indexOf("<!--", index)) !== -1) {
    const end = text.indexOf("-->", index + 4);
    if (end === -1) break;
    ranges.push({ start: index, end: end + 3 });
    index = end + 3;
  }
  return removeRanges(text, ranges);
}

function removeSqlComments(text) {
  const ranges = [];
  let state = "code";
  let quote = "";
  let start = -1;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const next = text[i + 1];
    if (state === "code") {
      if (char === "'" || char === '"' || char === "`") {
        state = "string";
        quote = char;
      } else if (
        char === "-" &&
        next === "-" &&
        (text[i + 2] === " " || text[i + 2] === "\t" || text[i + 2] === "\r" || text[i + 2] === "\n" || text[i + 2] === undefined)
      ) {
        state = "line";
        start = i;
        i++;
      } else if (char === "#") {
        state = "line";
        start = i;
      } else if (char === "/" && next === "*") {
        state = "block";
        start = i;
        i++;
      }
    } else if (state === "string") {
      if (char === "\\") i++;
      else if (char === quote) state = "code";
    } else if (state === "line") {
      if (char === "\r" || char === "\n") {
        ranges.push({ start, end: i });
        state = "code";
      }
    } else if (char === "*" && next === "/") {
      ranges.push({ start, end: i + 2 });
      state = "code";
      i++;
    }
  }
  if (state === "line") ranges.push({ start, end: text.length });
  return removeRanges(text, ranges);
}

function removeComments(text, fileName) {
  const extension = path.extname(fileName).toLowerCase();
  if ([".ts", ".tsx", ".js", ".jsx", ".cjs", ".mjs"].includes(extension)) {
    return removeTsComments(text, fileName);
  }
  if (extension === ".css") return removeCssComments(text);
  if (extension === ".html") return removeHtmlComments(text);
  if (extension === ".sql") return removeSqlComments(text);
  return text;
}

function removeImportConstBlankLines(text, fileName) {
  const extension = path.extname(fileName).toLowerCase();
  const kind = extension === ".tsx" || extension === ".jsx"
    ? ts.ScriptKind.JSX
    : extension === ".js" || extension === ".cjs" || extension === ".mjs"
      ? ts.ScriptKind.JS
      : ts.ScriptKind.TS;
  const source = ts.createSourceFile(fileName, text, ts.ScriptTarget.Latest, true, kind);
  const ranges = [];
  const category = (statement) => {
    if (ts.isImportDeclaration(statement)) return "import";
    if (ts.isVariableStatement(statement) && (statement.declarationList.flags & ts.NodeFlags.Const)) {
      return "const";
    }
    return "";
  };
  const processStatements = (statements) => {
    for (let i = 1; i < statements.length; i++) {
      const previous = statements[i - 1];
      const current = statements[i];
      if (!category(previous) || category(previous) !== category(current)) continue;
      const between = text.slice(previous.end, current.getStart());
      if (!/[\r\n]/.test(between)) continue;
      const lineStart = text.lastIndexOf("\n", current.getStart() - 1) + 1;
      const indent = text.slice(lineStart, current.getStart());
      if (!/^[\t ]*$/.test(indent)) continue;
      ranges.push({
        start: previous.end,
        end: current.getStart(),
        replacement: "\n" + indent,
      });
    }
  };
  const visit = (node) => {
    if (ts.isSourceFile(node) || ts.isBlock(node) || ts.isModuleBlock(node)) {
      processStatements(node.statements);
    }
    if (ts.isCaseBlock(node)) {
      for (const clause of node.clauses) processStatements(clause.statements);
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  let result = text;
  for (const range of ranges.sort((a, b) => b.start - a.start)) {
    result = result.slice(0, range.start) + range.replacement + result.slice(range.end);
  }
  return result;
}

function cleanupBlankLines(text) {
  const normalized = text.replace(/\r\n|\r/g, "\n");
  const collapsed = normalized.replace(/\n(?:[ \t]*\n){2,}/g, "\n\n");
  return collapsed.replace(/\n/g, text.includes("\r\n") ? "\r\n" : "\n");
}

function cleanFile(fileName) {
  const original = fs.readFileSync(fileName, "utf8");
  let text = removeComments(original, fileName);
  text = removeImportConstBlankLines(text, fileName);
  text = cleanupBlankLines(text);
  text = text.replace(/[ \t]+(?=\r?\n)/g, "");
  if (text !== original) {
    fs.writeFileSync(fileName, text, "utf8");
    return true;
  }
  return false;
}

try {
  const targets = resolveTargets(process.argv.slice(2));
  let changed = 0;
  for (const fileName of targets) {
    if (cleanFile(fileName)) changed++;
  }
  console.log(`Cleaning selesai. ${changed} dari ${targets.length} file berubah.`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
