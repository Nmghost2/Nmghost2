const expressionEl = document.getElementById('expression');
const resultEl = document.getElementById('result');

let currentValue = '0';
let previousValue = null;
let pendingOperator = null;
let justEvaluated = false;

function updateDisplay() {
  resultEl.textContent = currentValue;
  expressionEl.textContent = previousValue !== null
    ? `${formatNumber(previousValue)} ${pendingOperator}`
    : '';
}

function formatNumber(numStr) {
  const num = parseFloat(numStr);
  if (Number.isNaN(num)) return numStr;
  return num.toLocaleString('en-US', { maximumFractionDigits: 10 });
}

function inputDigit(digit) {
  if (justEvaluated) {
    currentValue = digit === '.' ? '0.' : digit;
    justEvaluated = false;
    return;
  }
  if (digit === '.') {
    if (currentValue.includes('.')) return;
    currentValue = currentValue === '0' ? '0.' : currentValue + '.';
    return;
  }
  currentValue = currentValue === '0' ? digit : currentValue + digit;
}

function clearAll() {
  currentValue = '0';
  previousValue = null;
  pendingOperator = null;
  justEvaluated = false;
}

function backspace() {
  if (justEvaluated) {
    clearAll();
    return;
  }
  currentValue = currentValue.length > 1 ? currentValue.slice(0, -1) : '0';
}

function toPercent() {
  currentValue = String(parseFloat(currentValue) / 100);
}

function compute(a, op, b) {
  switch (op) {
    case '+': return a + b;
    case '-': return a - b;
    case '×': return a * b;
    case '÷': return b === 0 ? NaN : a / b;
    default: return b;
  }
}

function setOperator(op) {
  if (pendingOperator && !justEvaluated) {
    evaluate();
  }
  previousValue = currentValue;
  pendingOperator = op;
  justEvaluated = false;
  currentValue = '0';
}

function evaluate() {
  if (pendingOperator === null || previousValue === null) return;
  const a = parseFloat(previousValue);
  const b = parseFloat(currentValue);
  const result = compute(a, pendingOperator, b);
  currentValue = Number.isNaN(result) ? 'Error' : String(round(result));
  previousValue = null;
  pendingOperator = null;
  justEvaluated = true;
}

function round(num) {
  return Math.round((num + Number.EPSILON) * 1e10) / 1e10;
}

document.querySelector('.buttons').addEventListener('click', (e) => {
  const btn = e.target.closest('.btn');
  if (!btn) return;

  const { action, value } = btn.dataset;

  if (action === 'clear') {
    clearAll();
  } else if (action === 'backspace') {
    backspace();
  } else if (action === 'percent') {
    toPercent();
  } else if (action === 'operator') {
    setOperator(value);
  } else if (action === 'equals') {
    evaluate();
  } else if (value !== undefined) {
    inputDigit(value);
  }

  btn.blur();
  updateDisplay();
});

window.addEventListener('keydown', (e) => {
  const { key } = e;
  if (/^[0-9]$/.test(key)) {
    inputDigit(key);
  } else if (key === '.') {
    inputDigit('.');
  } else if (key === '+' || key === '-') {
    setOperator(key);
  } else if (key === '*') {
    setOperator('×');
  } else if (key === '/') {
    e.preventDefault();
    setOperator('÷');
  } else if (key === 'Enter' || key === '=') {
    evaluate();
  } else if (key === 'Backspace') {
    backspace();
  } else if (key === 'Escape') {
    clearAll();
  } else if (key === '%') {
    toPercent();
  } else {
    return;
  }
  updateDisplay();
});

updateDisplay();
