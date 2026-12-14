/**
 * 轻量、零依赖 YAML 解析器（覆盖 essay.yml 所需的标准 YAML 1.2 子集）
 *
 * 支持特性：
 * - 顶层对象 / 顶层数组
 * - 嵌套对象、数组、对象数组（`- key: value`）
 * - 块标量：`|`, `|-`, `|+`, `>`, `>-`, `>+`
 * - 单引号 / 双引号字符串与常见转义
 * - 行内数组 `[a, b]`、空对象 `{}`、布尔值、数字、null
 * - 行内注释（`#` 前有空白）与整行注释
 */

interface Line {
  indent: number;
  text: string;
  raw: string;
  lineNo: number;
}

function stripInlineComment(value: string): string {
  let inSingle = false;
  let inDouble = false;
  for (let i = 0; i < value.length; i++) {
    const ch = value[i];
    if (ch === "'" && !inDouble) {
      inSingle = !inSingle;
    } else if (ch === '"' && !inSingle) {
      if (i === 0 || value[i - 1] !== "\\") inDouble = !inDouble;
    } else if (ch === "#" && !inSingle && !inDouble) {
      if (i === 0 || /\s/.test(value[i - 1])) {
        return value.slice(0, i).trimEnd();
      }
    }
  }
  return value.trimEnd();
}

function findMappingColon(text: string): number {
  let inSingle = false;
  let inDouble = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === "'" && !inDouble) {
      inSingle = !inSingle;
    } else if (ch === '"' && !inSingle) {
      if (i === 0 || text[i - 1] !== "\\") inDouble = !inDouble;
    } else if (ch === ":" && !inSingle && !inDouble) {
      const next = text[i + 1];
      if (next === undefined || next === " " || next === "\t") {
        return i;
      }
    }
  }
  return -1;
}

function unquoteKey(rawKey: string): string {
  const key = rawKey.trim();
  if (
    (key.startsWith('"') && key.endsWith('"')) ||
    (key.startsWith("'") && key.endsWith("'"))
  ) {
    return parseScalar(key) as string;
  }
  return key;
}

function parseDoubleQuoted(raw: string): string {
  let out = "";
  for (let i = 1; i < raw.length - 1; i++) {
    const ch = raw[i];
    if (ch === "\\" && i + 1 < raw.length - 1) {
      const next = raw[++i];
      switch (next) {
        case "n":
          out += "\n";
          break;
        case "r":
          out += "\r";
          break;
        case "t":
          out += "\t";
          break;
        case '"':
          out += '"';
          break;
        case "\\":
          out += "\\";
          break;
        default:
          out += next;
      }
    } else {
      out += ch;
    }
  }
  return out;
}

function splitFlowItems(inner: string): string[] {
  const items: string[] = [];
  let current = "";
  let inSingle = false;
  let inDouble = false;
  let depth = 0;

  for (let i = 0; i < inner.length; i++) {
    const ch = inner[i];
    if (ch === "'" && !inDouble) {
      inSingle = !inSingle;
      current += ch;
    } else if (ch === '"' && !inSingle) {
      if (i === 0 || inner[i - 1] !== "\\") inDouble = !inDouble;
      current += ch;
    } else if (!inSingle && !inDouble && (ch === "[" || ch === "{")) {
      depth++;
      current += ch;
    } else if (!inSingle && !inDouble && (ch === "]" || ch === "}")) {
      depth--;
      current += ch;
    } else if (!inSingle && !inDouble && depth === 0 && ch === ",") {
      items.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  if (current.trim().length > 0) {
    items.push(current.trim());
  }
  return items;
}

function parseScalar(rawInput: string): unknown {
  const trimmed = stripInlineComment(rawInput).trim();
  if (trimmed === "" || trimmed === "null" || trimmed === "~") return null;
  if (trimmed === "true") return true;
  if (trimmed === "false") return false;
  if (trimmed === "[]") return [];
  if (trimmed === "{}") return {};

  if (trimmed.startsWith('"') && trimmed.endsWith('"') && trimmed.length >= 2) {
    return parseDoubleQuoted(trimmed);
  }
  if (trimmed.startsWith("'") && trimmed.endsWith("'") && trimmed.length >= 2) {
    return trimmed.slice(1, -1).replaceAll("''", "'");
  }
  if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
    const inner = trimmed.slice(1, -1).trim();
    if (!inner) return [];
    return splitFlowItems(inner).map((item) => parseScalar(item));
  }
  if (/^-?(?:0|[1-9]\d*)(?:\.\d+)?$/.test(trimmed)) {
    return Number(trimmed);
  }
  return trimmed;
}

function preprocessLines(source: string): Line[] {
  const rawLines = source.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n").split("\n");
  const lines: Line[] = [];

  for (let i = 0; i < rawLines.length; i++) {
    const raw = rawLines[i];
    const trimmed = raw.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    let indent = 0;
    while (indent < raw.length && raw[indent] === " ") indent++;
    lines.push({ indent, text: trimmed, raw, lineNo: i + 1 });
  }
  return lines;
}

function parseBlockScalar(
  rawLines: string[],
  startRawIndex: number,
  parentIndent: number,
  indicator: string,
): { value: string; nextRawIndex: number } {
  const style = indicator[0]; // '|' or '>'
  const chomp = indicator.slice(1); // '', '-', '+'
  const collected: string[] = [];
  let blockIndent: number | null = null;
  let i = startRawIndex;

  for (; i < rawLines.length; i++) {
    const raw = rawLines[i];
    if (raw.trim() === "") {
      collected.push("");
      continue;
    }
    let indent = 0;
    while (indent < raw.length && raw[indent] === " ") indent++;
    if (indent <= parentIndent) break;
    if (blockIndent === null) blockIndent = indent;
    collected.push(raw.slice(Math.min(blockIndent, indent)));
  }

  let trailingEmpty = 0;
  while (collected.length > 0 && collected[collected.length - 1] === "") {
    collected.pop();
    trailingEmpty++;
  }

  let body: string;
  if (style === ">") {
    const paragraphs: string[] = [];
    let current: string[] = [];
    for (const line of collected) {
      if (line === "") {
        if (current.length) {
          paragraphs.push(current.join(" "));
          current = [];
        }
        paragraphs.push("");
      } else {
        current.push(line);
      }
    }
    if (current.length) paragraphs.push(current.join(" "));
    body = paragraphs.join("\n");
  } else {
    body = collected.join("\n");
  }

  if (chomp === "+") {
    body += "\n".repeat(trailingEmpty + (collected.length ? 1 : 0));
  } else if (chomp === "" && body.length > 0) {
    body += "\n";
  }

  return { value: body, nextRawIndex: i };
}

export function parseYaml(source: string): unknown {
  const rawLines = source.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n").split("\n");
  const lines = preprocessLines(source);
  if (lines.length === 0) return null;

  let idx = 0;

  function skipToRawIndex(targetRawIndex: number) {
    while (idx < lines.length && lines[idx].lineNo - 1 < targetRawIndex) {
      idx++;
    }
  }

  function isSequenceLine(line: Line): boolean {
    return line.text === "-" || line.text.startsWith("- ");
  }

  function parseNode(expectedIndent: number): unknown {
    if (idx >= lines.length) return null;
    const current = lines[idx];
    if (current.indent < expectedIndent) return null;
    if (isSequenceLine(current)) {
      return parseSequence(current.indent);
    }
    if (findMappingColon(current.text) !== -1) {
      return parseMapping(current.indent);
    }
    idx++;
    return parseScalar(current.text);
  }

  function parseSequence(seqIndent: number): unknown[] {
    const result: unknown[] = [];

    while (idx < lines.length) {
      const line = lines[idx];
      if (line.indent < seqIndent) break;
      if (line.indent > seqIndent || !isSequenceLine(line)) break;

      const afterDash = line.text.length > 1 ? line.text.slice(2).trimStart() : "";
      const itemContentIndent = line.indent + 2;
      idx++;

      if (!afterDash) {
        if (idx < lines.length && lines[idx].indent > seqIndent) {
          result.push(parseNode(lines[idx].indent));
        } else {
          result.push(null);
        }
        continue;
      }

      if (/^[|>][+-]?$/.test(stripInlineComment(afterDash).trim())) {
        const block = parseBlockScalar(
          rawLines,
          line.lineNo,
          seqIndent,
          stripInlineComment(afterDash).trim(),
        );
        skipToRawIndex(block.nextRawIndex);
        result.push(block.value);
        continue;
      }

      const colonPos = findMappingColon(afterDash);
      if (colonPos !== -1) {
        const obj: Record<string, unknown> = {};
        const key = unquoteKey(afterDash.slice(0, colonPos));
        const valRaw = afterDash.slice(colonPos + 1).trim();
        obj[key] = parseMappingValue(valRaw, line.lineNo, itemContentIndent);

        if (idx < lines.length && lines[idx].indent >= itemContentIndent) {
          const rest = parseMapping(lines[idx].indent);
          Object.assign(obj, rest);
        }
        result.push(obj);
      } else {
        result.push(parseScalar(afterDash));
      }
    }

    return result;
  }

  function parseMappingValue(valRaw: string, lineNo: number, parentIndent: number): unknown {
    const cleaned = stripInlineComment(valRaw).trim();
    if (/^[|>][+-]?$/.test(cleaned)) {
      const block = parseBlockScalar(rawLines, lineNo, parentIndent, cleaned);
      skipToRawIndex(block.nextRawIndex);
      return block.value;
    }
    if (cleaned !== "") {
      return parseScalar(valRaw);
    }
    if (idx < lines.length && lines[idx].indent > parentIndent) {
      return parseNode(lines[idx].indent);
    }
    return null;
  }

  function parseMapping(mapIndent: number): Record<string, unknown> {
    const result: Record<string, unknown> = {};

    while (idx < lines.length) {
      const line = lines[idx];
      if (line.indent < mapIndent) break;
      if (line.indent > mapIndent) break;
      if (isSequenceLine(line)) break;

      const colonPos = findMappingColon(line.text);
      if (colonPos === -1) break;

      const key = unquoteKey(line.text.slice(0, colonPos));
      const valRaw = line.text.slice(colonPos + 1).trim();
      idx++;

      result[key] = parseMappingValue(valRaw, line.lineNo, mapIndent);
    }

    return result;
  }

  return parseNode(lines[0].indent);
}
