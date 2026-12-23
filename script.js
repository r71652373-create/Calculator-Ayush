const display = document.getElementById("display");
const expression = document.getElementById("expression");

let currentInput = "";
let history = [];

function updateDisplay() {
display.textContent = currentInput || "0";
}

function appendValue(value) {
if (currentInput === "Error") currentInput = "";

const last = currentInput.slice(-1);

if ("+-*/".includes(value) && "+-*/".includes(last)) {
currentInput = currentInput.slice(0, -1);
}

currentInput += value;
updateDisplay();
}

function clearDisplay() {
currentInput = "";
expression.textContent = "Ready to calculate";
updateDisplay();
}

function deleteLast() {
currentInput = currentInput.slice(0, -1);
updateDisplay();
}

function calculate() {
if (!currentInput) return;

try {
let result = evaluateExpression(currentInput);

if (!Number.isFinite(result)) {
throw new Error("Invalid calculation");
}

result = Number.parseFloat(result.toPrecision(12));

const oldExpression = currentInput;

history.unshift({
expression: oldExpression,
result: result
});

if (history.length > 50) history.pop();

expression.textContent = oldExpression + " =";
currentInput = String(result);
updateDisplay();
renderHistory();

} catch (error) {
expression.textContent = "Invalid calculation";
currentInput = "Error";
updateDisplay();
}
}

function evaluateExpression(source) {
let s = source.toLowerCase().replace(/\s/g, "");

s = s.replace(/π/g, "pi");
s = s.replace(/×/g, "*").replace(/÷/g, "/");
s = s.replace(/√/g, "sqrt");

const tokens = [];
let i = 0;

while (i < s.length) {
const rest = s.slice(i);
const number = rest.match(/^(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?/);

if (number) {
tokens.push({ type: "number", value: Number(number[0]) });
i += number[0].length;
continue;
}

const word = rest.match(/^[a-z]+/);

if (word) {
const name = word[0];

if (name === "pi") {
tokens.push({ type: "number", value: Math.PI });
} else if (name === "e") {
tokens.push({ type: "number", value: Math.E });
} else if (["sin", "cos", "tan", "sqrt", "log", "ln"].includes(name)) {
tokens.push({ type: "function", value: name });
} else {
throw new Error("Unknown function");
}

i += name.length;
continue;
}

if ("+-*/%^()".includes(s[i])) {
tokens.push({ type: "symbol", value: s[i] });
i++;
continue;
}

throw new Error("Invalid character");
}

let position = 0;

function peek() {
return tokens[position];
}

function take(value) {
if (peek() && peek().value === value) {
position++;
return true;
}
return false;
}

function parseExpression() {
let value = parseTerm();

while (peek() && ["+", "-"].includes(peek().value)) {
const op = tokens[position++].value;
const right = parseTerm();
value = op === "+" ? value + right : value - right;
}

return value;
}

function parseTerm() {
let value = parsePower();

while (peek() && ["*", "/", "%"].includes(peek().value)) {
const op = tokens[position++].value;
const right = parsePower();

if (op === "*") value *= right;
if (op === "/") value /= right;
if (op === "%") value %= right;
}

return value;
}

function parsePower() {
let value = parseUnary();

if (take("^")) {
value = Math.pow(value, parsePower());
}

return value;
}

function parseUnary() {
if (take("+")) return parseUnary();
if (take("-")) return -parseUnary();

return parsePrimary();
}

function parsePrimary() {
const token = peek();

if (!token) throw new Error("Missing value");

if (token.type === "number") {
position++;
return token.value;
}

if (take("(")) {
const value = parseExpression();

if (!take(")")) throw new Error("Missing bracket");

return value;
}

if (token.type === "function") {
position++;
const name = token.value;

if (!take("(")) throw new Error("Function needs bracket");

const argument = parseExpression();

if (!take(")")) throw new Error("Missing bracket");

let answer;

if (name === "sin") answer = Math.sin(argument * Math.PI / 180);
if (name === "cos") answer = Math.cos(argument * Math.PI / 180);
if (name === "tan") answer = Math.tan(argument * Math.PI / 180);
if (name === "sqrt") answer = Math.sqrt(argument);
if (name === "log") answer = Math.log10(argument);
if (name === "ln") answer = Math.log(argument);

return answer;
}

throw new Error("Invalid expression");
}

const result = parseExpression();

if (position !== tokens.length) {
throw new Error("Incomplete expression");
}

return result;
}

document.querySelectorAll("[data-value]").forEach(button => {
button.addEventListener("click", () => {
appendValue(button.dataset.value);
});
});

document.querySelectorAll("[data-action]").forEach(button => {
button.addEventListener("click", () => {
const action = button.dataset.action;

if (action === "clear") clearDisplay();
if (action === "delete") deleteLast();
if (action === "calculate") calculate();
});
});

function renderHistory() {
const list = document.getElementById("historyList");

if (!history.length) {
list.innerHTML = '<p class="empty-message">No calculation history yet.</p>';
return;
}

list.innerHTML = history.map(item => `
<div class="history-item">
<p>${escapeHTML(item.expression)}</p>
<strong>${escapeHTML(String(item.result))}</strong>
</div>
`).join("");
}

function escapeHTML(value) {
return value.replace(/[&<>"']/g, char => ({
"&": "&amp;",
"<": "&lt;",
">": "&gt;",
'"': "&quot;",
"'": "&#39;"
})[char]);
}

document.getElementById("clearHistory").addEventListener("click", () => {
history = [];
renderHistory();
});

document.querySelectorAll(".tab").forEach(tab => {
tab.addEventListener("click", () => {
document.querySelectorAll(".tab").forEach(item => {
item.classList.remove("active");
});

document.querySelectorAll(".panel").forEach(panel => {
panel.classList.remove("active");
});

tab.classList.add("active");
document.getElementById(tab.dataset.tab).classList.add("active");
});
});

document.getElementById("themeToggle").addEventListener("click", event => {
document.body.classList.toggle("light");

event.currentTarget.textContent =
document.body.classList.contains("light") ? "☀️" : "🌙";
});

const amountInput = document.getElementById("amount");
const fromCurrency = document.getElementById("fromCurrency");
const toCurrency = document.getElementById("toCurrency");
const conversionResult = document.getElementById("conversionResult");
const exchangeStatus = document.getElementById("exchangeStatus");

document.getElementById("swapCurrency").addEventListener("click", () => {
const oldFrom = fromCurrency.value;
fromCurrency.value = toCurrency.value;
toCurrency.value = oldFrom;
});

document.getElementById("convertCurrency").addEventListener("click", convertCurrency);

async function convertCurrency() {
const amount = Number(amountInput.value);
const from = fromCurrency.value;
const to = toCurrency.value;

if (!Number.isFinite(amount) || amount < 0) {
exchangeStatus.textContent = "Please enter a valid amount.";
return;
}

if (from === to) {
conversionResult.innerHTML =
`<p>Converted Amount</p><h2>${amount.toLocaleString()} ${to}</h2>`;
exchangeStatus.textContent = "Same currency selected.";
return;
}

exchangeStatus.textContent = "Getting latest exchange rate...";

try {
const response = await fetch(
`https://open.er-api.com/v6/latest/${from}`
);

if (!response.ok) throw new Error("Network error");

const data = await response.json();

if (data.result !== "success" || !data.rates[to]) {
throw new Error("Rate unavailable");
}

const converted = amount * data.rates[to];

conversionResult.innerHTML =
`<p>Converted Amount</p><h2>${converted.toLocaleString(undefined, {
maximumFractionDigits: 4
})} ${to}</h2>`;

exchangeStatus.textContent =
`Rate: 1 ${from} = ${data.rates[to]} ${to}. Updated: ${data.time_last_update_utc}`;

} catch (error) {
exchangeStatus.textContent =
"Exchange rate unavailable. Please check your internet and try again.";
}
}

updateDisplay();
renderHistory();
