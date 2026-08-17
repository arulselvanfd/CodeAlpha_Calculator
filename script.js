let current = '0';
let previous = null;
let operator = null;
let justEvaluated = false;
const currentEl = document.getElementById('current');
const historyEl = document.getElementById('history');
const opSymbol = { '+': '+', '-': '−', '*': '×', '/': '÷' };

function inputDigit(d) {
  if (current === 'Error') clearAll();
  if (justEvaluated) { current = d; previous = null; operator = null; justEvaluated = false; updateHistory(''); return; }
  if (d === '0' && current === '0') return;
  if (current === '0') current = d;
  else if (current.length < 12) current += d;
}

function inputDecimal() {
  if (current === 'Error') clearAll();
  if (justEvaluated) { current = '0.'; previous = null; operator = null; justEvaluated = false; updateHistory(''); return; }
  if (!current.includes('.')) current += '.';
}

function chooseOp(nextOp) {
  if (current === 'Error') return;
  const val = parseFloat(current);
  if (operator && previous !== null && !justEvaluated) {
    const result = compute(previous, val, operator);
    if (result === null) { showError(); return; }
    previous = result;
    current = formatResult(result);
  } else {
    previous = val;
  }
  operator = nextOp;
  justEvaluated = false;
  current = '0';
  updateHistory(`${formatResult(previous)} ${opSymbol[nextOp]}`);
}

function equals() {
  if (operator === null || previous === null) return;
  const val = parseFloat(current);
  const result = compute(previous, val, operator);
  if (result === null) { showError(); return; }
  updateHistory(`${formatResult(previous)} ${opSymbol[operator]} ${formatResult(val)} =`);
  current = formatResult(result);
  previous = null;
  operator = null;
  justEvaluated = true;
}

function compute(a, b, op) {
  let r;
  switch (op) {
    case '+': r = a + b; break;
    case '-': r = a - b; break;
    case '*': r = a * b; break;
    case '/': if (b === 0) return null; r = a / b; break;
    default: return null;
  }
  return Math.round((r + Number.EPSILON) * 1e10) / 1e10;
}

function percent() {
  if (current === 'Error') return;
  let val = parseFloat(current);
  if (previous !== null && operator) val = previous * (val / 100);
  else val = val / 100;
  current = formatResult(val);
  justEvaluated = false;
}

function deleteLast() {
  if (current === 'Error') { clearAll(); return; }
  if (justEvaluated) { current = '0'; justEvaluated = false; return; }
  if (current.length <= 1 || (current.length === 2 && current.startsWith('-'))) current = '0';
  else current = current.slice(0, -1);
}

function clearAll() {
  current = '0';
  previous = null;
  operator = null;
  justEvaluated = false;
  updateHistory('');
}

function formatResult(n) {
  if (!isFinite(n) || isNaN(n)) return 'Error';
  let s = parseFloat(n.toPrecision(12)).toString();
  if (s.length > 14) s = n.toExponential(8);
  return s;
}

function showError() {
  current = 'Error';
  previous = null;
  operator = null;
  justEvaluated = false;
  updateHistory('');
}

function updateHistory(text) { historyEl.textContent = text; }
function render() { currentEl.textContent = current; }

const buttons = document.querySelectorAll('button');
buttons.forEach(btn => {
  btn.addEventListener('click', () => { handleAction(btn); render(); });
});

function handleAction(btn) {
  if (btn.dataset.num !== undefined) inputDigit(btn.dataset.num);
  else if (btn.dataset.op) chooseOp(btn.dataset.op);
  else if (btn.dataset.action === 'decimal') inputDecimal();
  else if (btn.dataset.action === 'equals') equals();
  else if (btn.dataset.action === 'clear') clearAll();
  else if (btn.dataset.action === 'delete') deleteLast();
  else if (btn.dataset.action === 'percent') percent();
}

const keyMap = { '0':'0','1':'1','2':'2','3':'3','4':'4','5':'5','6':'6','7':'7','8':'8','9':'9','.':'.','+':'+','-':'-','*':'*','/':'/' };

document.addEventListener('keydown', (e) => {
  let target = null;
  if (e.key in keyMap) {
    const v = keyMap[e.key];
    if (/\d/.test(v)) target = document.querySelector(`[data-num="${v}"]`);
    else if (v === '.') target = document.querySelector('[data-action="decimal"]');
    else target = document.querySelector(`[data-op="${v}"]`);
  } else if (e.key === 'Enter' || e.key === '=') target = document.querySelector('[data-action="equals"]');
  else if (e.key === 'Backspace') target = document.querySelector('[data-action="delete"]');
  else if (e.key === 'Escape') target = document.querySelector('[data-action="clear"]');
  else if (e.key === '%') target = document.querySelector('[data-action="percent"]');
  
  if (target) {
    e.preventDefault();
    handleAction(target);
    render();
    target.classList.remove('pulse');
    void target.offsetWidth;
    target.classList.add('pulse');
  }
});

render();