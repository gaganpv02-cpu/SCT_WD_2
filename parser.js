function evaluate(input) {
  const tokens = tokenize(input);
  let pos = 0;

  const peek = () => tokens[pos];
  const next = () => tokens[pos++];
  const isOp = (t, ops) => t && t.type === "op" && ops.includes(t.value);

  function parseExpr() {
    let value = parseTerm();
    while (isOp(peek(), ["+", "-"])) {
      const op = next().value;
      const rhs = parseTerm();
      value = op === "+" ? value + rhs : value - rhs;
    }
    return value;
  }

  function parseTerm() {
    let value = parseFactor();
    while (isOp(peek(), ["*", "/"])) {
      const op = next().value;
      const rhs = parseFactor();
      if (op === "/" && rhs === 0) throw new Error("Cannot divide by zero");
      value = op === "*" ? value * rhs : value / rhs;
    }
    return value;
  }

  function parseFactor() {
    const t = next();
    if (!t) throw new Error("Incomplete expression");

    if (t.type === "num") return t.value;

    if (t.value === "-") return -parseFactor();
    if (t.value === "+") return parseFactor();

    if (t.value === "(") {
      const value = parseExpr();
      const close = next();
      if (!close || close.value !== ")") throw new Error("Missing )");
      return value;
    }

    throw new Error("Unexpected " + t.value);
  }

  const result = parseExpr();
  if (pos !== tokens.length) throw new Error("Check parentheses");
  return result;
}

function tokenize(input) {
  const tokens = [];
  let i = 0;

  while (i < input.length) {
    const ch = input[i];

    if (ch === " ") {
      i++;
    } else if (/[0-9.]/.test(ch)) {
      let raw = "";
      while (i < input.length && /[0-9.]/.test(input[i])) raw += input[i++];
      if (raw === "." || raw.split(".").length > 2) throw new Error("Invalid number");
      tokens.push({ type: "num", value: parseFloat(raw) });
    } else if ("+-*/()".includes(ch)) {
      tokens.push({ type: "op", value: ch });
      i++;
    } else {
      throw new Error("Unknown symbol " + ch);
    }
  }

  return tokens;
}