/**
 * Calculator - Main Script
 * Handles input, operations, display updates, and keyboard support
 */

const display = document.getElementById('display');
const expressionEl = document.getElementById('expression');
const buttons = document.querySelectorAll('.btn');

// Calculator state
let currentValue = '0';
let previousValue = '';
let operator = null;
let shouldResetDisplay = false;

/**
 * Update the display screen
 */
function updateDisplay(value, isError = false) {
  display.textContent = value;
  display.classList.toggle('error', isError);
}

/**
 * Update the expression preview above the result
 */
function updateExpression() {
  if (previousValue && operator) {
    const opSymbol = { '+': '+', '-': '−', '*': '×', '/': '÷' }[operator];
    expressionEl.textContent = `${previousValue} ${opSymbol}`;
  } else {
    expressionEl.textContent = '';
  }
}

/**
 * Handle number button press
 */
function inputNumber(num) {
  if (shouldResetDisplay) {
    currentValue = num;
    shouldResetDisplay = false;
  } else {
    currentValue = currentValue === '0' ? num : currentValue + num;
  }
  updateDisplay(currentValue);
}

/**
 * Handle decimal point input
 */
function inputDecimal() {
  if (shouldResetDisplay) {
    currentValue = '0.';
    shouldResetDisplay = false;
  } else if (!currentValue.includes('.')) {
    currentValue += '.';
  }
  updateDisplay(currentValue);
}

/**
 * Store operator and prepare for next number
 */
function inputOperator(op) {
  if (operator && !shouldResetDisplay) {
    calculate();
  }

  previousValue = currentValue;
  operator = op;
  shouldResetDisplay = true;
  updateExpression();

  // Highlight active operator button
  buttons.forEach(btn => btn.classList.remove('active'));
  const activeBtn = document.querySelector(`[data-action="operator"][data-value="${op}"]`);
  if (activeBtn) activeBtn.classList.add('active');
}

/**
 * Perform the calculation
 */
function calculate() {
  if (!operator || !previousValue) return;

  const prev = parseFloat(previousValue);
  const current = parseFloat(currentValue);

  if (isNaN(prev) || isNaN(current)) {
    showError('Invalid input');
    return;
  }

  let result;

  switch (operator) {
    case '+':
      result = prev + current;
      break;
    case '-':
      result = prev - current;
      break;
    case '*':
      result = prev * current;
      break;
    case '/':
      if (current === 0) {
        showError('Cannot divide by zero');
        return;
      }
      result = prev / current;
      break;
    default:
      return;
  }

  // Round to avoid floating point errors
  result = Math.round(result * 1e10) / 1e10;

  expressionEl.textContent = `${previousValue} ${getOpSymbol(operator)} ${currentValue} =`;
  currentValue = String(result);
  operator = null;
  previousValue = '';
  shouldResetDisplay = true;

  buttons.forEach(btn => btn.classList.remove('active'));
  updateDisplay(currentValue);
}

/**
 * Get display symbol for operator
 */
function getOpSymbol(op) {
  return { '+': '+', '-': '−', '*': '×', '/': '÷' }[op] || op;
}

/**
 * Show error message on display
 */
function showError(message) {
  updateDisplay(message, true);
  resetState();
}

/**
 * Reset calculator state
 */
function resetState() {
  currentValue = '0';
  previousValue = '';
  operator = null;
  shouldResetDisplay = false;
  expressionEl.textContent = '';
  buttons.forEach(btn => btn.classList.remove('active'));
}

/**
 * Clear all (C button)
 */
function clearAll() {
  resetState();
  updateDisplay('0');
}

/**
 * Backspace - remove last digit
 */
function backspace() {
  if (shouldResetDisplay || currentValue.length <= 1) {
    currentValue = '0';
  } else {
    currentValue = currentValue.slice(0, -1);
  }
  updateDisplay(currentValue);
}

/**
 * Percentage calculation
 */
function percentage() {
  const value = parseFloat(currentValue);
  if (isNaN(value)) {
    showError('Invalid input');
    return;
  }
  currentValue = String(value / 100);
  updateDisplay(currentValue);
}

/**
 * Handle button clicks via event delegation
 */
buttons.forEach(btn => {
  btn.addEventListener('click', () => {
    const action = btn.dataset.action;
    const value = btn.dataset.value;

    switch (action) {
      case 'number':
        inputNumber(value);
        break;
      case 'decimal':
        inputDecimal();
        break;
      case 'operator':
        inputOperator(value);
        break;
      case 'equals':
        calculate();
        break;
      case 'clear':
        clearAll();
        break;
      case 'backspace':
        backspace();
        break;
      case 'percent':
        percentage();
        break;
    }
  });
});

/**
 * Keyboard support mapping
 */
const keyMap = {
  '0': () => inputNumber('0'),
  '1': () => inputNumber('1'),
  '2': () => inputNumber('2'),
  '3': () => inputNumber('3'),
  '4': () => inputNumber('4'),
  '5': () => inputNumber('5'),
  '6': () => inputNumber('6'),
  '7': () => inputNumber('7'),
  '8': () => inputNumber('8'),
  '9': () => inputNumber('9'),
  '.': inputDecimal,
  '+': () => inputOperator('+'),
  '-': () => inputOperator('-'),
  '*': () => inputOperator('*'),
  '/': () => inputOperator('/'),
  'Enter': calculate,
  '=': calculate,
  'Escape': clearAll,
  'Backspace': backspace,
  '%': percentage,
};

document.addEventListener('keydown', (e) => {
  // Prevent default for calculator keys
  if (keyMap[e.key]) {
    e.preventDefault();
    keyMap[e.key]();
  }
});
