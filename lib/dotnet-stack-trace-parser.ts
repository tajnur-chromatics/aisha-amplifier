export interface Parameter {
  type: string;
  name: string;
}

export interface StackFrame {
  raw: string;
  namespaceAndClass: string;
  methodName: string;
  parametersRaw: string;
  parameters: Parameter[];
  filePath: string | null;
  fileName: string | null;
  lineNumber: number | null;
}

export interface ParsedStackTrace {
  exceptionType: string;
  message: string;
  frames: StackFrame[];
}

/**
 * Splits a parameter list string by commas, respecting generic type brackets.
 * E.g. "int x, Dictionary<string, int> dict" -> ["int x", "Dictionary<string, int> dict"]
 */
function splitParameters(paramsStr: string): string[] {
  const tokens: string[] = [];
  let current = "";
  let depth = 0;

  for (const char of paramsStr) {
    if (char === "<" || char === "(" || char === "[") {
      depth++;
      current += char;
    } else if (char === ">" || char === ")" || char === "]") {
      depth--;
      current += char;
    } else if (char === "," && depth === 0) {
      tokens.push(current);
      current = "";
    } else {
      current += char;
    }
  }

  if (current.trim()) {
    tokens.push(current);
  }

  return tokens;
}

/**
 * Parses a .NET stack trace string into structured data.
 *
 * Supports formats like:
 *   ExceptionType: message
 *      at Namespace.Class.Method(params) in path:line N
 *      at Namespace.Class.Method(params)
 */
export function parseDotNetStackTrace(text: string): ParsedStackTrace | null {
  const lines = text.split("\n").map((l) => l.replace(/\r$/, ""));

  // Find the exception header (first line that looks like "Type: message")
  let exceptionType = "";
  let message = "";
  let startIndex = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    const exceptionMatch = line.match(/^([A-Za-z0-9_\.]+Exception[^:]*):\s*(.*)$/);
    if (exceptionMatch) {
      exceptionType = exceptionMatch[1];
      message = exceptionMatch[2];
      startIndex = i + 1;
      break;
    }
  }

  // If no exception header found, check if this is just a stack trace (starts with "at ")
  const hasFrames = lines.some((l) => /^\s+at\s+/.test(l));
  if (!exceptionType && !hasFrames) {
    return null;
  }

  const frames: StackFrame[] = [];

  for (let i = startIndex; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) continue;

    const frameMatch = line.match(/^\s+at\s+(.+?)(?:\s+in\s+(.+?):line\s+(\d+))?$/);
    if (frameMatch) {
      const methodPart = frameMatch[1];
      const openParen = methodPart.indexOf("(");

      const closeParen = methodPart.lastIndexOf(")");
      const beforeParen = openParen === -1 ? methodPart : methodPart.slice(0, openParen);
      const parametersRaw =
        openParen !== -1 && closeParen > openParen ? methodPart.slice(openParen + 1, closeParen) : "";

      const isCtor = beforeParen.endsWith("..ctor") || beforeParen.endsWith("..cctor");
      const searchEnd = isCtor ? beforeParen.length - 5 : beforeParen.length;
      const lastDot = beforeParen.lastIndexOf(".", searchEnd - 1);

      const parameters: Parameter[] = [];
      if (parametersRaw) {
        const paramTokens = splitParameters(parametersRaw);
        for (const token of paramTokens) {
          const trimmed = token.trim();
          if (!trimmed) continue;
          const lastSpace = trimmed.lastIndexOf(" ");
          if (lastSpace > 0) {
            parameters.push({
              type: trimmed.slice(0, lastSpace).trim(),
              name: trimmed.slice(lastSpace + 1).trim(),
            });
          } else {
            parameters.push({ type: trimmed, name: "" });
          }
        }
      }

      const filePath = frameMatch[2] || null;
      const fileName = filePath ? filePath.replace(/\\/g, "/").split("/").pop() || filePath : null;

      frames.push({
        raw: line,
        namespaceAndClass: lastDot > 0 ? beforeParen.slice(0, lastDot) : "",
        methodName: lastDot > 0 ? beforeParen.slice(lastDot + 1) : beforeParen,
        parametersRaw,
        parameters,
        filePath,
        fileName,
        lineNumber: frameMatch[3] ? parseInt(frameMatch[3], 10) : null,
      });
    }
  }

  if (!exceptionType && frames.length === 0) {
    return null;
  }

  return {
    exceptionType,
    message,
    frames,
  };
}

/**
 * Checks whether a block of text looks like a .NET stack trace.
 */
export function isDotNetStackTrace(text: string): boolean {
  const lines = text.split("\n");
  return lines.some((line) => /^\s+at\s+/.test(line));
}
