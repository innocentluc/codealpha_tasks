(function () {
    'use strict';

    // --- DOM references ---
    const display = document.getElementById('display');
    const expressionEl = document.getElementById('expression');
    const buttonsEl = document.querySelector('.buttons');

    // --- Calculator state ---
    const state = {
        operand1: null,     // first operand (number)
        operator: null,     // current operator string (+, -, *, /)
        operand2: null,     // second operand (number) – stored for chaining
        waitingForOperand: false,   // true after operator or = — next digit starts new operand
        justCalculated: false,      // true right after = — next digit or operator resets
        expressionText: '',         // what to show in the expression line
    };

    // --- Helpers ---
    function getDisplayValue() {
        const val = parseFloat(display.textContent);
        return isNaN(val) ? 0 : val;
    }

    function setDisplayValue(value, keepExpression) {
        // Format the number nicely, limit to reasonable decimal places
        if (typeof value === 'number' && !Number.isInteger(value)) {
            display.textContent = parseFloat(value.toFixed(10)).toString();
        } else if (typeof value === 'number') {
            display.textContent = value.toString();
        } else {
            display.textContent = value;
        }
        if (!keepExpression) {
            expressionEl.textContent = '';
            state.expressionText = '';
        }
    }

    function updateExpression(text) {
        state.expressionText = text;
        expressionEl.textContent = text;
    }

    /** Reset everything to initial state */
    function resetCalculator() {
        state.operand1 = null;
        state.operator = null;
        state.operand2 = null;
        state.waitingForOperand = false;
        state.justCalculated = false;
        setDisplayValue(0);
        updateExpression('');
    }

    /** Perform the pending operation stored in state. Returns the result or NaN. */
    function compute(a, operator, b) {
        switch (operator) {
            case '+': return a + b;
            case '-': return a - b;
            case '*': return a * b;
            case '/':
                if (b === 0) return NaN;
                return a / b;
            default: return NaN;
        }
    }

    // --- Core actions ---

    function inputDigit(digit) {
        if (digit < '0' || digit > '9') return;

        if (state.justCalculated) {
            // Start fresh
            resetCalculator();
        }

        if (state.waitingForOperand) {
            display.textContent = digit;
            state.waitingForOperand = false;
        } else {
            const current = display.textContent;
            // Prevent multiple leading zeros
            if (current === '0') {
                display.textContent = digit;
            } else {
                // Limit to reasonable length (15 digits)
                if (current.replace('-', '').replace('.', '').length >= 15) return;
                display.textContent = current + digit;
            }
        }
    }

    function inputDecimal() {
        if (state.justCalculated) {
            resetCalculator();
            display.textContent = '0.';
            state.waitingForOperand = false;
            return;
        }

        if (state.waitingForOperand) {
            display.textContent = '0.';
            state.waitingForOperand = false;
            return;
        }

        const current = display.textContent;
        if (!current.includes('.')) {
            display.textContent = current + '.';
        }
    }

    function handleOperator(nextOperator) {
        const currentValue = getDisplayValue();

        if (state.justCalculated) {
            // After =, treat result as operand1 for chaining
            state.operand1 = currentValue;
            state.operand2 = null;
            state.justCalculated = false;
            state.waitingForOperand = true;
            state.operator = nextOperator;
            updateExpression(`${state.operand1} ${getOperatorSymbol(nextOperator)}`);
            return;
        }

        if (state.operator && !state.waitingForOperand) {
            // Chain: compute previous operation with current value as operand2
            const result = compute(state.operand1, state.operator, currentValue);
            if (isNaN(result) || !isFinite(result)) {
                setDisplayValue('Error');
                updateExpression('');
                state.operand1 = null;
                state.operator = null;
                state.operand2 = null;
                state.waitingForOperand = false;
                state.justCalculated = false;
                return;
            }
            setDisplayValue(result, true);
            state.operand1 = result;
            state.operand2 = null;
        } else if (state.operator && state.waitingForOperand) {
            // User is changing operator — just update it, keep operand1
            // (display didn't change, still shows operand1)
        } else {
            // First operator entry
            state.operand1 = currentValue;
            state.operand2 = null;
        }

        state.operator = nextOperator;
        state.waitingForOperand = true;
        state.justCalculated = false;

        updateExpression(`${state.operand1} ${getOperatorSymbol(nextOperator)}`);
    }

    function calculate() {
        if (state.operator === null) {
            // No pending operation — just show result of current display
            state.operand1 = getDisplayValue();
            setDisplayValue(state.operand1);
            state.justCalculated = true;
            state.waitingForOperand = true;
            return;
        }

        const currentValue = getDisplayValue();

        if (state.waitingForOperand && state.operand2 !== null) {
            // Repeated = after chained result — use stored operand2
            const result = compute(state.operand1, state.operator, state.operand2);
            if (isNaN(result) || !isFinite(result)) {
                setDisplayValue('Error');
                updateExpression('');
                resetPartialState();
                return;
            }
            updateExpression(`${state.operand1} ${getOperatorSymbol(state.operator)} ${state.operand2} =`);
            setDisplayValue(result);
            state.operand1 = result;
            state.justCalculated = true;
            state.waitingForOperand = true;
            return;
        }

        // Normal calculation
        state.operand2 = currentValue;
        const result = compute(state.operand1, state.operator, state.operand2);
        if (isNaN(result) || !isFinite(result)) {
            setDisplayValue('Error');
            updateExpression('');
            state.operand1 = null;
            state.operator = null;
            state.operand2 = null;
            state.waitingForOperand = false;
            state.justCalculated = false;
            return;
        }

        updateExpression(`${state.operand1} ${getOperatorSymbol(state.operator)} ${state.operand2} =`);
        setDisplayValue(result);
        state.operand1 = result;
        state.justCalculated = true;
        state.waitingForOperand = true;
    }

    function clearDisplay() {
        resetCalculator();
    }

    function deleteLast() {
        if (state.justCalculated || state.waitingForOperand) return;
        const current = display.textContent;
        if (current.length <= 1 || (current.length === 2 && current.startsWith('-'))) {
            display.textContent = '0';
        } else {
            display.textContent = current.slice(0, -1);
        }
    }

    function negate() {
        const current = display.textContent;
        if (current === '0') return;
        if (current.startsWith('-')) {
            display.textContent = current.slice(1);
        } else {
            display.textContent = '-' + current;
        }
    }

    function percent() {
        const current = getDisplayValue();
        const result = current / 100;
        setDisplayValue(result);
    }

    // --- Utilities ---
    function getOperatorSymbol(op) {
        switch (op) {
            case '*': return '×';
            case '/': return '÷';
            default: return op;
        }
    }

    function resetPartialState() {
        state.operand1 = null;
        state.operator = null;
        state.operand2 = null;
        state.waitingForOperand = false;
        state.justCalculated = false;
    }

    // --- Event handling ---
    function handleButtonClick(event) {
        const button = event.target.closest('button');
        if (!button) return;

        const action = button.dataset.action;
        const value = button.dataset.value;

        switch (action) {
            case 'number':
                inputDigit(value);
                break;
            case 'decimal':
                inputDecimal();
                break;
            case 'operator':
                handleOperator(value);
                break;
            case 'calculate':
                calculate();
                break;
            case 'clear':
                clearDisplay();
                break;
            case 'delete':
                deleteLast();
                break;
            case 'negate':
                negate();
                break;
            case 'percent':
                percent();
                break;
        }
    }

    function handleKeyboard(event) {
        const key = event.key;

        // Prevent default for keys we handle (avoids scrolling, etc.)
        if (/^[0-9]$/.test(key)) {
            event.preventDefault();
            inputDigit(key);
            return;
        }

        switch (key) {
            case '+':
            case '-':
            case '*':
                event.preventDefault();
                handleOperator(key);
                break;
            case '/':
                event.preventDefault();
                handleOperator('/');
                break;
            case '.':
                event.preventDefault();
                inputDecimal();
                break;
            case 'Enter':
            case '=':
                event.preventDefault();
                calculate();
                break;
            case 'Backspace':
                event.preventDefault();
                deleteLast();
                break;
            case 'Delete':
            case 'Escape':
                event.preventDefault();
                clearDisplay();
                break;
            case '%':
                event.preventDefault();
                percent();
                break;
        }
    }

    // --- Initialization ---
    function init() {
        // Remove existing inline onclick handlers from HTML (if any) — ours are all data-* now
        resetCalculator();

        // Attach click handler via delegation
        buttonsEl.addEventListener('click', handleButtonClick);

        // Keyboard support
        document.addEventListener('keydown', handleKeyboard);
    }

    // Run when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();