const tapeEl = document.getElementById("tape");
const readoutEl = document.getElementById("readout");
const statusEl = document.getElementById("status");
const keysEl = document.getElementById("keys");

const OPERATORS = ["+", "-", "*", "/"];
const SYMBOLS = { "*": "x", "/": "÷" };

let expr = "";           
let justEvaluated = false; 

function formatNumber(n) {
  // Rounding removes floating-point noise such as 0.1 + 0.2 = 0.30000000000000004
  return String(parseFloat(n.toPrecision(12)));
}

function lastNumber() {
  const match = expr.match(/[0-9.]*$/);
  return match && match[0] !== "" ? match[0] : "0";
}

function render() {
  tapeEl.textContent = expr.replace(/[*/]/g, (c) => SYMBOLS[c]);

  const text = justEvaluated || expr === "" ? (expr || "0") : lastNumber();
  readoutEl.textContent = text;
  readoutEl.classList.toggle("is-long", text.length > 9);
}

function setError(message) {
  statusEl.textContent = message;
}

function clearStatus() {
  statusEl.textContent = "";
}

function press(key) {
  clearStatus();

  if (key === "clear") {
    expr = "";
    justEvaluated = false;
    render();
    return;
  }

  if (key === "backspace") {
    if (justEvaluated) expr = "";
    else expr = expr.slice(0, -1);
    justEvaluated = false;
    render();
    return;
  }

  if (key === "enter") {
    if (expr === "") return;
    try {
      expr = formatNumber(evaluate(expr));
      justEvaluated = true;
    } catch (err) {
      setError(err.message);
    }
    render();
    return;
  }

  if (/[0-9.]/.test(key)) {
    if (justEvaluated) {
      expr = "";
      justEvaluated = false;
    }
    if (key === "." && lastNumber().includes(".")) return; // one dot per number
    expr += key;
    render();
    return;
  }

  // Parentheses
  if (key === "(" || key === ")") {
    if (justEvaluated) {
      expr = "";
      justEvaluated = false;
    }
    expr += key;
    render();
    return;
  }

  // Operators
  if (OPERATORS.includes(key)) {
    if (justEvaluated) justEvaluated = false; // continue calculating from the result

    if (expr === "") {
      if (key === "-") expr = "-"; 
      render();
      return;
    }

    const last = expr[expr.length - 1];
    if (OPERATORS.includes(last)) {
      expr = expr.slice(0, -1) + key;
    } else if (last !== "(") {
      expr += key;
    }
    render();
  }
}

// Mouse and touch
keysEl.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-key]");
  if (button) press(button.dataset.key);
});

// Keyboard
const KEY_MAP = {
  Enter: "enter",
  "=": "enter",
  Backspace: "backspace",
  Escape: "clear",
  Delete: "clear",
  x: "*",
  "*": "*",
  "/": "/",
  "+": "+",
  "-": "-",
  "(": "(",
  ")": ")",
  ".": ".",
};
for (let d = 0; d <= 9; d++) KEY_MAP[String(d)] = String(d);

document.addEventListener("keydown", (event) => {
  const key = KEY_MAP[event.key];
  if (!key) return;

  event.preventDefault();

  const button = document.querySelector(`button[data-key="${CSS.escape(key)}"]`);
  if (button) {
    button.classList.add("is-pressed");
    setTimeout(() => button.classList.remove("is-pressed"), 120);
  }
  press(key);
});

render();