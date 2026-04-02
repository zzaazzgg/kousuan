function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function choose(list) {
  return list[randomInt(0, list.length - 1)];
}

function inRange(value, min, max) {
  const lower = min === "" ? -Infinity : Number(min);
  const upper = max === "" ? Infinity : Number(max);
  return value >= lower && value <= upper;
}

function hasCarry(left, right) {
  for (let p = 0; p < Math.max(String(left).length, String(right).length); p += 1) {
    if (Math.floor(left / 10 ** p) % 10 + Math.floor(right / 10 ** p) % 10 >= 10) return true;
  }
  return false;
}

function hasBorrow(left, right) {
  for (let p = 0; p < Math.max(String(left).length, String(right).length); p += 1) {
    if (Math.floor(left / 10 ** p) % 10 < Math.floor(right / 10 ** p) % 10) return true;
  }
  return false;
}

function hasMultiplyCarry(left, right) {
  const a = Math.abs(Math.trunc(left));
  const b = Math.abs(Math.trunc(right));
  const digitsA = String(a).split("").reverse().map((digit) => +digit);
  const digitsB = String(b).split("").reverse().map((digit) => +digit);
  const acc = Array.from({ length: digitsA.length + digitsB.length }, () => 0);

  for (let i = 0; i < digitsA.length; i += 1) {
    for (let j = 0; j < digitsB.length; j += 1) {
      acc[i + j] += digitsA[i] * digitsB[j];
    }
  }

  for (let k = 0; k < acc.length; k += 1) {
    if (acc[k] >= 10) return true;
  }

  return false;
}

function attempt(make, validate, times = 500) {
  for (let index = 0; index < times; index += 1) {
    const item = make();
    if (validate(item)) return item;
  }
  throw new Error("当前参数过严，无法生成题目，请放宽范围。");
}

function normalizeNumber(value) {
  if (!Number.isFinite(value)) return value;
  if (Math.abs(value - Math.round(value)) < 1e-9) return Math.round(value);
  return Number(value.toFixed(2));
}

function hasPrintableDecimal(value) {
  if (!Number.isFinite(value)) return false;
  return Math.abs(value * 100 - Math.round(value * 100)) < 1e-9;
}

function formatNumber(value) {
  const normalized = normalizeNumber(value);
  if (!Number.isFinite(normalized)) return String(value);
  if (Number.isInteger(normalized)) return String(normalized);
  return normalized.toFixed(2).replace(/\.?0+$/, "");
}

function chooseBlankMode(config) {
  if (!("blankDistribution" in config)) return "result";
  if (config.blankDistribution === "random") return choose(["result", "left", "right"]);
  const options = [
    { mode: "result", weight: Math.max(0, +config.blankResultWeight || 0) },
    { mode: "left", weight: Math.max(0, +config.blankLeftWeight || 0) },
    { mode: "right", weight: Math.max(0, +config.blankRightWeight || 0) },
  ].filter((item) => item.weight > 0);
  const total = options.reduce((sum, item) => sum + item.weight, 0);
  let ticket = Math.random() * total;
  for (const option of options) {
    ticket -= option.weight;
    if (ticket <= 0) return option.mode;
  }
  return options[options.length - 1]?.mode || "result";
}

function addQuestion(config) {
  const pair = attempt(
    () => ({ left: randomInt(+config.leftMin, +config.leftMax), right: randomInt(+config.rightMin, +config.rightMax) }),
    ({ left, right }) => {
      if (!config.allowZero && (left === 0 || right === 0)) return false;
      if (!config.allowCarry && hasCarry(left, right)) return false;
      return inRange(left + right, config.resultMin, config.resultMax);
    }
  );
  const result = pair.left + pair.right;
  const blankMode = chooseBlankMode(config);
  if (blankMode === "left") return `____ + ${pair.right} = ${result}`;
  if (blankMode === "right") return `${pair.left} + ____ = ${result}`;
  return `${pair.left} + ${pair.right} = ____`;
}

function subtractQuestion(config) {
  const pair = attempt(
    () => ({ left: randomInt(+config.minuendMin, +config.minuendMax), right: randomInt(+config.subtrahendMin, +config.subtrahendMax) }),
    ({ left, right }) => {
      if (config.disallowNegative && left < right) return false;
      if (!config.allowZeroResult && left === right) return false;
      if (!config.allowBorrow && hasBorrow(left, right)) return false;
      return inRange(left - right, config.resultMin, config.resultMax);
    }
  );
  const result = pair.left - pair.right;
  const blankMode = chooseBlankMode(config);
  if (blankMode === "left") return `____ - ${pair.right} = ${result}`;
  if (blankMode === "right") return `${pair.left} - ____ = ${result}`;
  return `${pair.left} - ${pair.right} = ____`;
}

function multiplyQuestion(config) {
  const pair = attempt(
    () => ({ left: randomInt(+config.leftMin, +config.leftMax), right: randomInt(+config.rightMin, +config.rightMax) }),
    ({ left, right }) => {
      if (!config.allowZero && (left === 0 || right === 0)) return false;
      if (!config.allowCarry && hasMultiplyCarry(left, right)) return false;
      return inRange(left * right, config.resultMin, config.resultMax);
    }
  );
  const result = pair.left * pair.right;
  const blankMode = chooseBlankMode(config);
  if (blankMode === "left") return `____ × ${pair.right} = ${result}`;
  if (blankMode === "right") return `${pair.left} × ____ = ${result}`;
  return `${pair.left} × ${pair.right} = ____`;
}

function divideQuestion(config) {
  const item = attempt(
    () => {
      const divisor = randomInt(+config.divisorMin, +config.divisorMax);
      if (config.avoidFraction !== false) {
        const quotient = randomInt(+config.quotientMin, +config.quotientMax);
        return { divisor, quotient, dividend: divisor * quotient };
      }
      const dividend = randomInt(+config.dividendMin, +config.dividendMax);
      return { divisor, dividend, quotient: normalizeNumber(dividend / divisor) };
    },
    ({ dividend, divisor, quotient }) => (
      dividend >= +config.dividendMin
      && dividend <= +config.dividendMax
      && divisor >= +config.divisorMin
      && divisor <= +config.divisorMax
      && quotient >= +config.quotientMin
      && quotient <= +config.quotientMax
      && (config.avoidFraction !== false ? Number.isInteger(quotient) : hasPrintableDecimal(quotient))
    )
  );
  const blankMode = chooseBlankMode(config);
  const quotientText = formatNumber(item.quotient);
  if (blankMode === "left") return `____ ÷ ${item.divisor} = ${quotientText}`;
  if (blankMode === "right") return `${item.dividend} ÷ ____ = ${quotientText}`;
  return `${item.dividend} ÷ ${item.divisor} = ____`;
}

function remainderQuestion(config) {
  const item = attempt(
    () => {
      const divisor = randomInt(+config.divisorMin, +config.divisorMax);
      const quotient = randomInt(+config.quotientMin, +config.quotientMax);
      const remainderMax = Math.min(+config.remainderMax, divisor - 1);
      const remainder = randomInt(+config.remainderMin, remainderMax);
      return { divisor, quotient, remainder, dividend: divisor * quotient + remainder };
    },
    ({ divisor, remainder, dividend }) => remainder > 0 && remainder < divisor && dividend >= +config.dividendMin && dividend <= +config.dividendMax
  );
  const blankMode = chooseBlankMode(config);
  if (blankMode === "left") return `____ ÷ ${item.divisor} = ${item.quotient} …… ${item.remainder}`;
  if (blankMode === "right") return `${item.dividend} ÷ ____ = ${item.quotient} …… ${item.remainder}`;
  return `${item.dividend} ÷ ${item.divisor} = ____ …… ____`;
}

function formulaQuestion(config) {
  const item = attempt(
    () => {
      const op = choose(config.operators);
      if (op === "+") {
        const left = randomInt(+config.leftMin, +config.leftMax);
        const right = randomInt(+config.rightMin, +config.rightMax);
        return { op, left, right, value: left + right };
      }
      if (op === "-") {
        const leftMin = Math.max(+config.leftMin, +config.rightMin);
        if (leftMin > +config.leftMax) return null;
        const left = randomInt(leftMin, +config.leftMax);
        const rightMax = Math.min(+config.rightMax, left);
        if (+config.rightMin > rightMax) return null;
        const right = randomInt(+config.rightMin, rightMax);
        return { op, left, right, value: left - right };
      }
      if (op === "×") {
        const left = randomInt(+config.leftMin, +config.leftMax);
        const right = randomInt(+config.rightMin, +config.rightMax);
        return { op, left, right, value: left * right };
      }
      const divisor = randomInt(+config.rightMin, +config.rightMax);
      const quotientMin = config.resultMin === "" ? 1 : Math.max(1, +config.resultMin);
      const quotientMax = config.resultMax === "" ? Math.max(quotientMin, Math.floor(+config.leftMax / Math.max(1, divisor))) : +config.resultMax;
      if (quotientMin > quotientMax) return null;
      const quotient = randomInt(quotientMin, quotientMax);
      const dividend = divisor * quotient;
      return { op, left: dividend, right: divisor, value: quotient };
    },
    (item) => item !== null && item.left >= +config.leftMin && item.left <= +config.leftMax && item.right >= +config.rightMin && item.right <= +config.rightMax && inRange(item.value, config.resultMin, config.resultMax)
  );
  const workspaceLines = item.op === "+" || item.op === "-"
    ? Math.max(2, +config.addSubSpaceLines || 2)
    : Math.max(2, +config.mulDivSpaceLines || 2);
  return { kind: "formula", prompt: `${item.left} ${item.op} ${item.right} =`, workspaceLines };
}

function buildMixedAdditionConfig(config) {
  return {
    leftMin: config.additionOperandMin,
    leftMax: config.additionOperandMax,
    rightMin: config.additionOperandMin,
    rightMax: config.additionOperandMax,
    resultMin: config.additionResultMin,
    resultMax: config.additionResultMax,
    allowFraction: Boolean(config.allowFraction),
    allowNegative: Boolean(config.allowNegative),
  };
}

function buildMixedSubtractionConfig(config) {
  return {
    minuendMin: config.subtractionMinuendMin,
    minuendMax: config.subtractionMinuendMax,
    subtrahendMin: config.subtractionSubtrahendMin,
    subtrahendMax: config.subtractionSubtrahendMax,
    resultMin: config.subtractionResultMin,
    resultMax: config.subtractionResultMax,
    allowFraction: Boolean(config.allowFraction),
    allowNegative: Boolean(config.allowNegative),
  };
}

function buildMixedMultiplicationConfig(config) {
  return {
    leftMin: config.multiplicationOperandMin,
    leftMax: config.multiplicationOperandMax,
    rightMin: config.multiplicationOperandMin,
    rightMax: config.multiplicationOperandMax,
    resultMin: config.multiplicationResultMin,
    resultMax: config.multiplicationResultMax,
    allowFraction: Boolean(config.allowFraction),
    allowNegative: Boolean(config.allowNegative),
  };
}

function buildMixedDivisionConfig(config) {
  return {
    dividendMin: config.divisionDividendMin,
    dividendMax: config.divisionDividendMax,
    divisorMin: config.divisionDivisorMin,
    divisorMax: config.divisionDivisorMax,
    quotientMin: config.divisionResultMin,
    quotientMax: config.divisionResultMax,
    avoidFraction: config.allowFraction ? false : true,
    allowFraction: Boolean(config.allowFraction),
    allowNegative: Boolean(config.allowNegative),
  };
}

function buildMixedStart(op, opConfig) {
  const allowNegative = Boolean(opConfig.allowNegative);
  const allowFraction = Boolean(opConfig.allowFraction);
  const valueAllowed = (value) => (allowFraction ? hasPrintableDecimal(value) : Number.isInteger(normalizeNumber(value)));

  if (op === "+") {
    return attempt(
      () => ({ current: randomInt(+opConfig.leftMin, +opConfig.leftMax), operand: randomInt(+opConfig.rightMin, +opConfig.rightMax) }),
      ({ current, operand }) => {
        if (!allowNegative && (current < 0 || operand < 0)) return false;
        const value = current + operand;
        if (!allowNegative && value < 0) return false;
        if (!inRange(value, opConfig.resultMin, opConfig.resultMax)) return false;
        return valueAllowed(value);
      },
      160
    );
  }
  if (op === "-") {
    return attempt(
      () => ({ current: randomInt(+opConfig.minuendMin, +opConfig.minuendMax), operand: randomInt(+opConfig.subtrahendMin, +opConfig.subtrahendMax) }),
      ({ current, operand }) => {
        if (!allowNegative && (current < 0 || operand < 0)) return false;
        const value = current - operand;
        if (!allowNegative && value < 0) return false;
        if (!inRange(value, opConfig.resultMin, opConfig.resultMax)) return false;
        return valueAllowed(value);
      },
      160
    );
  }
  if (op === "×") {
    return attempt(
      () => ({ current: randomInt(+opConfig.leftMin, +opConfig.leftMax), operand: randomInt(+opConfig.rightMin, +opConfig.rightMax) }),
      ({ current, operand }) => {
        if (!allowNegative && (current < 0 || operand < 0)) return false;
        const value = current * operand;
        if (!allowNegative && value < 0) return false;
        if (!inRange(value, opConfig.resultMin, opConfig.resultMax)) return false;
        return valueAllowed(value);
      },
      160
    );
  }
  if (opConfig.avoidFraction === false) {
    return attempt(
      () => {
        const divisor = randomInt(+opConfig.divisorMin, +opConfig.divisorMax);
        const dividend = randomInt(+opConfig.dividendMin, +opConfig.dividendMax);
        return { current: dividend, operand: divisor };
      },
      ({ current, operand }) => {
        const quotient = current / operand;
        return operand !== 0
          && (allowNegative || (current >= 0 && operand >= 0 && quotient >= 0))
          && quotient >= +opConfig.quotientMin
          && quotient <= +opConfig.quotientMax
          && hasPrintableDecimal(quotient);
      },
      160
    );
  }
  return attempt(
    () => {
      const divisor = randomInt(+opConfig.divisorMin, +opConfig.divisorMax);
      const quotient = randomInt(+opConfig.quotientMin, +opConfig.quotientMax);
      return { current: divisor * quotient, operand: divisor };
    },
    ({ current, operand }) => operand !== 0
      && (allowNegative || (current >= 0 && operand >= 0))
      && current >= +opConfig.dividendMin
      && current <= +opConfig.dividendMax,
    160
  );
}

function applyOperation(current, op, operand) {
  if (op === "+") return current + operand;
  if (op === "-") return current - operand;
  if (op === "×") return current * operand;
  return current / operand;
}

function getOperandFromAddition(current, config) {
  if (!config.allowFraction && !Number.isInteger(current)) return null;
  if (config.allowFraction && !hasPrintableDecimal(current)) return null;
  if (current < +config.leftMin || current > +config.leftMax) return null;
  return attempt(
    () => ({ operand: randomInt(+config.rightMin, +config.rightMax) }),
    ({ operand }) => {
      if (!config.allowNegative && (current < 0 || operand < 0)) return false;
      const value = current + operand;
      if (!config.allowNegative && value < 0) return false;
      if (!inRange(value, config.resultMin, config.resultMax)) return false;
      return config.allowFraction ? hasPrintableDecimal(value) : Number.isInteger(value);
    },
    120
  ).operand;
}

function getOperandFromSubtraction(current, config) {
  if (!config.allowFraction && !Number.isInteger(current)) return null;
  if (config.allowFraction && !hasPrintableDecimal(current)) return null;
  if (current < +config.minuendMin || current > +config.minuendMax) return null;
  return attempt(
    () => ({ operand: randomInt(+config.subtrahendMin, +config.subtrahendMax) }),
    ({ operand }) => {
      if (!config.allowNegative && (current < 0 || operand < 0)) return false;
      const value = current - operand;
      if (!config.allowNegative && value < 0) return false;
      if (!inRange(value, config.resultMin, config.resultMax)) return false;
      return config.allowFraction ? hasPrintableDecimal(value) : Number.isInteger(value);
    },
    120
  ).operand;
}

function getOperandFromMultiplication(current, config) {
  if (!config.allowFraction && !Number.isInteger(current)) return null;
  if (config.allowFraction && !hasPrintableDecimal(current)) return null;
  if (current < +config.leftMin || current > +config.leftMax) return null;
  return attempt(
    () => ({ operand: randomInt(+config.rightMin, +config.rightMax) }),
    ({ operand }) => {
      if (!config.allowNegative && (current < 0 || operand < 0)) return false;
      const value = current * operand;
      if (!config.allowNegative && value < 0) return false;
      if (!inRange(value, config.resultMin, config.resultMax)) return false;
      return config.allowFraction ? hasPrintableDecimal(value) : Number.isInteger(value);
    },
    120
  ).operand;
}

function getOperandFromDivision(current, config) {
  if (!config.allowNegative && current < 0) return null;
  if (current < +config.dividendMin || current > +config.dividendMax) return null;
  const divisors = [];
  for (let divisor = +config.divisorMin; divisor <= +config.divisorMax; divisor += 1) {
    const quotient = current / divisor;
    if (divisor === 0) continue;
    if (!config.allowNegative && divisor < 0) continue;
    if (config.avoidFraction !== false && current % divisor !== 0) continue;
    if (quotient >= +config.quotientMin && quotient <= +config.quotientMax && (config.avoidFraction !== false ? Number.isInteger(quotient) : hasPrintableDecimal(quotient))) {
      divisors.push(divisor);
    }
  }
  if (divisors.length === 0) return null;
  return choose(divisors);
}

function isMixedValueAllowed(value, op, config) {
  const normalized = normalizeNumber(value);
  if (!Number.isFinite(normalized)) return false;
  if (op === "÷" && config.avoidFraction === false) {
    return normalized >= +config.quotientMin && normalized <= +config.quotientMax && hasPrintableDecimal(normalized);
  }
  if (config.allowFraction) return hasPrintableDecimal(normalized);
  return Number.isInteger(normalized);
}

function evaluateMixedExpression(numbers, ops) {
  const values = [...numbers];
  const operators = [...ops];
  const trace = [];
  const isMulDiv = (op) => op === "×" || op === "÷";

  let index = 0;
  while (index < operators.length) {
    const op = operators[index];
    if (!isMulDiv(op)) {
      index += 1;
      continue;
    }
    const left = values[index];
    const right = values[index + 1];
    const result = applyOperation(left, op, right);
    trace.push({ op, left, right, result });
    values.splice(index, 2, result);
    operators.splice(index, 1);
  }

  while (operators.length > 0) {
    const op = operators[0];
    const left = values[0];
    const right = values[1];
    const result = applyOperation(left, op, right);
    trace.push({ op, left, right, result });
    values.splice(0, 2, result);
    operators.splice(0, 1);
  }

  return { value: values[0], trace };
}

function getMixedConstraints(config) {
  const num = (value) => (value === "" ? "" : +value);
  return {
    "+": {
      leftMin: num(config.additionOperandMin),
      leftMax: num(config.additionOperandMax),
      rightMin: num(config.additionOperandMin),
      rightMax: num(config.additionOperandMax),
      resultMin: num(config.additionResultMin),
      resultMax: num(config.additionResultMax),
    },
    "-": {
      leftMin: num(config.subtractionMinuendMin),
      leftMax: num(config.subtractionMinuendMax),
      rightMin: num(config.subtractionSubtrahendMin),
      rightMax: num(config.subtractionSubtrahendMax),
      resultMin: num(config.subtractionResultMin),
      resultMax: num(config.subtractionResultMax),
    },
    "×": {
      leftMin: num(config.multiplicationOperandMin),
      leftMax: num(config.multiplicationOperandMax),
      rightMin: num(config.multiplicationOperandMin),
      rightMax: num(config.multiplicationOperandMax),
      resultMin: num(config.multiplicationResultMin),
      resultMax: num(config.multiplicationResultMax),
    },
    "÷": {
      leftMin: num(config.divisionDividendMin),
      leftMax: num(config.divisionDividendMax),
      rightMin: num(config.divisionDivisorMin),
      rightMax: num(config.divisionDivisorMax),
      resultMin: num(config.divisionResultMin),
      resultMax: num(config.divisionResultMax),
    },
  };
}

function validateMixedStep(step, constraints, allowNegative, allowFraction) {
  const range = constraints[step.op];
  if (!range) return false;
  if (!allowNegative && (step.left < 0 || step.right < 0 || step.result < 0)) return false;
  if (!inRange(step.left, range.leftMin, range.leftMax)) return false;
  if (!inRange(step.right, range.rightMin, range.rightMax)) return false;
  if (!inRange(step.result, range.resultMin, range.resultMax)) return false;
  const normalized = normalizeNumber(step.result);
  if (allowFraction) return hasPrintableDecimal(normalized);
  return Number.isInteger(normalized);
}

function mixedOperationQuestion(config) {
  const localConfigs = {
    "+": buildMixedAdditionConfig(config),
    "-": buildMixedSubtractionConfig(config),
    "×": buildMixedMultiplicationConfig(config),
    "÷": buildMixedDivisionConfig(config),
  };
  const opMap = {
    "+": { picker: getOperandFromAddition },
    "-": { picker: getOperandFromSubtraction },
    "×": { picker: getOperandFromMultiplication },
    "÷": { picker: getOperandFromDivision },
  };

  const availableOps = config.operators;
  if (availableOps.length === 0) throw new Error("混合运算至少要保留一个运算符。");

  const requiredOp = typeof config.__requiredOp === "string" && availableOps.includes(config.__requiredOp)
    ? config.__requiredOp
    : null;
  const totalSteps = Math.max(2, Math.min(3, Math.floor(+config.steps || 2)));
  const allowNegative = Boolean(config.allowNegative);
  const allowFraction = Boolean(config.allowFraction);

  if (!config.showBrackets) {
    const constraints = getMixedConstraints(config);
    const isMulDiv = (op) => op === "×" || op === "÷";
    const toMin = (value) => (value === "" ? -Infinity : Number(value));
    const toMax = (value) => (value === "" ? Infinity : Number(value));
    const intersect = (current, next) => ({
      min: Math.max(current.min, next.min),
      max: Math.min(current.max, next.max),
    });

    const buildTraceSkeleton = (ops) => {
      const values = Array.from({ length: ops.length + 1 }, (_, index) => ({ kind: "lit", index }));
      const operators = [...ops];
      const steps = [];

      let index = 0;
      while (index < operators.length) {
        const op = operators[index];
        if (!isMulDiv(op)) {
          index += 1;
          continue;
        }
        const left = values[index];
        const right = values[index + 1];
        steps.push({ op, left, right });
        values.splice(index, 2, { kind: "tmp", id: steps.length });
        operators.splice(index, 1);
      }

      while (operators.length > 0) {
        const op = operators[0];
        const left = values[0];
        const right = values[1];
        steps.push({ op, left, right });
        values.splice(0, 2, { kind: "tmp", id: steps.length });
        operators.splice(0, 1);
      }

      return steps;
    };

    const pickIntInRange = (range, { disallowZero = false } = {}) => {
      const lower = Math.ceil(range.min);
      const upper = Math.floor(range.max);
      if (!Number.isFinite(lower) || !Number.isFinite(upper) || lower > upper) return null;
      for (let tries = 0; tries < 60; tries += 1) {
        const value = randomInt(lower, upper);
        if (!allowNegative && value < 0) continue;
        if (disallowZero && value === 0) continue;
        return value;
      }
      return null;
    };

    const result = attempt(
      () => {
        const ops = Array.from({ length: totalSteps }, () => choose(availableOps));
        if (requiredOp) ops[randomInt(0, ops.length - 1)] = requiredOp;
        if (ops.some((op) => !constraints[op])) return null;

        const skeleton = buildTraceSkeleton(ops);
        const literalRanges = Array.from({ length: totalSteps + 1 }, () => ({ min: -Infinity, max: Infinity }));
        const disallowZero = new Set();

        skeleton.forEach((step) => {
          const range = constraints[step.op];
          if (!range) return;
          if (step.left.kind === "lit") {
            literalRanges[step.left.index] = intersect(literalRanges[step.left.index], { min: toMin(range.leftMin), max: toMax(range.leftMax) });
          }
          if (step.right.kind === "lit") {
            literalRanges[step.right.index] = intersect(literalRanges[step.right.index], { min: toMin(range.rightMin), max: toMax(range.rightMax) });
            if (step.op === "÷") disallowZero.add(step.right.index);
          }
        });

        const numbers = literalRanges.map((range, index) => pickIntInRange(range, { disallowZero: disallowZero.has(index) }));

        if (numbers.some((value) => value === null)) return null;
        const evalResult = evaluateMixedExpression(numbers, ops);
        if (!hasPrintableDecimal(evalResult.value)) return null;
        if (!allowNegative && evalResult.value < 0) return null;
        if (!allowFraction && !Number.isInteger(normalizeNumber(evalResult.value))) return null;
        if (evalResult.trace.length !== totalSteps) return null;
        if (!evalResult.trace.every((step) => validateMixedStep(step, constraints, allowNegative, allowFraction))) return null;

        const expr = numbers.map((value, idx) => {
          if (idx === 0) return formatNumber(value);
          return `${ops[idx - 1]} ${formatNumber(value)}`;
        }).join(" ");

        return `${expr} = ____`;
      },
      (value) => typeof value === "string" && value.length > 0,
      1500
    );
    return result;
  }

  const constraints = getMixedConstraints(config);
  const result = attempt(
    () => {
      const firstOp = requiredOp || choose(availableOps);
      const first = buildMixedStart(firstOp, localConfigs[firstOp]);
      let current = applyOperation(first.current, firstOp, first.operand);
      const steps = [];
      if (!isMixedValueAllowed(current, firstOp, localConfigs[firstOp])) return null;
      if (!allowNegative && current < 0) return null;
      if (!validateMixedStep({ op: firstOp, left: first.current, right: first.operand, result: current }, constraints, allowNegative, allowFraction)) return null;
      steps.push({ op: firstOp, operand: first.operand });

      for (let step = 1; step < totalSteps; step += 1) {
        let applied = null;
        for (const op of shuffle(availableOps)) {
          try {
            const operand = opMap[op].picker(current, localConfigs[op]);
            if (operand === null) continue;
            const next = applyOperation(current, op, operand);
            if (!isMixedValueAllowed(next, op, localConfigs[op])) continue;
            if (!allowNegative && next < 0) continue;
            if (!validateMixedStep({ op, left: current, right: operand, result: next }, constraints, allowNegative, allowFraction)) continue;
            applied = { op, operand, next };
            break;
          } catch {
            continue;
          }
        }

        if (!applied) return null;
        current = applied.next;
        steps.push({ op: applied.op, operand: applied.operand });
      }

      return { start: first.current, steps };
    },
    (item) => item !== null
  );

  let text = formatNumber(result.start);
  result.steps.forEach((step) => {
    text = `(${text} ${step.op} ${formatNumber(step.operand)})`;
  });

  return `${text} = ____`;
}

const QUESTION_BUILDERS = {
  addition: addQuestion,
  subtraction: subtractQuestion,
  multiplication: multiplyQuestion,
  division: divideQuestion,
  remainderDivision: remainderQuestion,
  formula: formulaQuestion,
  mixedOperation: mixedOperationQuestion,
};

function shuffle(list) {
  return [...list].sort(() => Math.random() - 0.5);
}
