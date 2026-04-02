const APP_VERSION = "v2026.03.31.2";
const QUESTIONS_PER_PAGE = 100;

const TYPE_LABELS = {
  addition: "加法",
  subtraction: "减法",
  multiplication: "乘法",
  division: "除法",
  modulo: "求余",
  expression: "列式",
};

const DIFFICULTY_LABELS = {
  basic: "基础",
  standard: "标准",
  advanced: "提高",
  challenge: "挑战",
};

const GRADE_PROFILES = {
  grade1: {
    label: "一年级",
    hint: "以 10 到 100 以内加减为主，低难度不启用乘除和求余。",
    basic: {
      recommendedTypes: ["addition", "subtraction"],
      additionMax: 10,
      subtractionMax: 10,
      multiplicationMax: 0,
      divisionDivisorMax: 0,
      divisionQuotientMax: 0,
      moduloDivisorMax: 0,
      expressionSteps: 0,
      expressionOps: ["+", "-"],
      additionCarry: false,
      subtractionBorrow: false,
    },
    standard: {
      recommendedTypes: ["addition", "subtraction"],
      additionMax: 20,
      subtractionMax: 20,
      multiplicationMax: 0,
      divisionDivisorMax: 0,
      divisionQuotientMax: 0,
      moduloDivisorMax: 0,
      expressionSteps: 1,
      expressionOps: ["+", "-"],
      additionCarry: true,
      subtractionBorrow: true,
    },
    advanced: {
      recommendedTypes: ["addition", "subtraction", "expression"],
      additionMax: 50,
      subtractionMax: 50,
      multiplicationMax: 0,
      divisionDivisorMax: 0,
      divisionQuotientMax: 0,
      moduloDivisorMax: 0,
      expressionSteps: 2,
      expressionOps: ["+", "-"],
      additionCarry: true,
      subtractionBorrow: true,
    },
    challenge: {
      recommendedTypes: ["addition", "subtraction", "expression"],
      additionMax: 100,
      subtractionMax: 100,
      multiplicationMax: 0,
      divisionDivisorMax: 0,
      divisionQuotientMax: 0,
      moduloDivisorMax: 0,
      expressionSteps: 2,
      expressionOps: ["+", "-"],
      additionCarry: true,
      subtractionBorrow: true,
    },
  },
  grade2: {
    label: "二年级",
    hint: "进入表内乘除法阶段，标准以上难度开始支持简单列式和少量求余。",
    basic: {
      recommendedTypes: ["addition", "subtraction", "multiplication"],
      additionMax: 100,
      subtractionMax: 100,
      multiplicationMax: 5,
      divisionDivisorMax: 5,
      divisionQuotientMax: 5,
      moduloDivisorMax: 0,
      expressionSteps: 1,
      expressionOps: ["+", "-"],
      additionCarry: true,
      subtractionBorrow: true,
    },
    standard: {
      recommendedTypes: ["addition", "subtraction", "multiplication", "division"],
      additionMax: 100,
      subtractionMax: 100,
      multiplicationMax: 9,
      divisionDivisorMax: 9,
      divisionQuotientMax: 9,
      moduloDivisorMax: 0,
      expressionSteps: 2,
      expressionOps: ["+", "-", "×"],
      additionCarry: true,
      subtractionBorrow: true,
    },
    advanced: {
      recommendedTypes: ["addition", "subtraction", "multiplication", "division", "expression"],
      additionMax: 200,
      subtractionMax: 200,
      multiplicationMax: 9,
      divisionDivisorMax: 9,
      divisionQuotientMax: 9,
      moduloDivisorMax: 6,
      expressionSteps: 2,
      expressionOps: ["+", "-", "×", "÷"],
      additionCarry: true,
      subtractionBorrow: true,
    },
    challenge: {
      recommendedTypes: ["addition", "subtraction", "multiplication", "division", "modulo", "expression"],
      additionMax: 300,
      subtractionMax: 300,
      multiplicationMax: 12,
      divisionDivisorMax: 12,
      divisionQuotientMax: 12,
      moduloDivisorMax: 9,
      expressionSteps: 2,
      expressionOps: ["+", "-", "×", "÷"],
      additionCarry: true,
      subtractionBorrow: true,
    },
  },
  grade3: {
    label: "三年级",
    hint: "推荐混合四则运算，支持两步到三步列式，求余更常见。",
    basic: {
      recommendedTypes: ["addition", "subtraction", "multiplication", "division"],
      additionMax: 300,
      subtractionMax: 300,
      multiplicationMax: 9,
      divisionDivisorMax: 9,
      divisionQuotientMax: 12,
      moduloDivisorMax: 6,
      expressionSteps: 2,
      expressionOps: ["+", "-", "×"],
      additionCarry: true,
      subtractionBorrow: true,
    },
    standard: {
      recommendedTypes: ["addition", "subtraction", "multiplication", "division", "expression"],
      additionMax: 500,
      subtractionMax: 500,
      multiplicationMax: 12,
      divisionDivisorMax: 12,
      divisionQuotientMax: 12,
      moduloDivisorMax: 9,
      expressionSteps: 2,
      expressionOps: ["+", "-", "×", "÷"],
      additionCarry: true,
      subtractionBorrow: true,
    },
    advanced: {
      recommendedTypes: ["addition", "subtraction", "multiplication", "division", "modulo", "expression"],
      additionMax: 1000,
      subtractionMax: 1000,
      multiplicationMax: 15,
      divisionDivisorMax: 12,
      divisionQuotientMax: 15,
      moduloDivisorMax: 12,
      expressionSteps: 3,
      expressionOps: ["+", "-", "×", "÷"],
      additionCarry: true,
      subtractionBorrow: true,
    },
    challenge: {
      recommendedTypes: ["addition", "subtraction", "multiplication", "division", "modulo", "expression"],
      additionMax: 2000,
      subtractionMax: 2000,
      multiplicationMax: 20,
      divisionDivisorMax: 12,
      divisionQuotientMax: 20,
      moduloDivisorMax: 12,
      expressionSteps: 3,
      expressionOps: ["+", "-", "×", "÷"],
      additionCarry: true,
      subtractionBorrow: true,
    },
  },
  grade4: {
    label: "四年级",
    hint: "适合大数口算和更复杂的混合运算，列式默认加入乘除搭配。",
    basic: {
      recommendedTypes: ["addition", "subtraction", "multiplication", "division", "expression"],
      additionMax: 2000,
      subtractionMax: 2000,
      multiplicationMax: 20,
      divisionDivisorMax: 15,
      divisionQuotientMax: 20,
      moduloDivisorMax: 12,
      expressionSteps: 2,
      expressionOps: ["+", "-", "×", "÷"],
      additionCarry: true,
      subtractionBorrow: true,
    },
    standard: {
      recommendedTypes: ["addition", "subtraction", "multiplication", "division", "modulo", "expression"],
      additionMax: 5000,
      subtractionMax: 5000,
      multiplicationMax: 30,
      divisionDivisorMax: 15,
      divisionQuotientMax: 25,
      moduloDivisorMax: 12,
      expressionSteps: 3,
      expressionOps: ["+", "-", "×", "÷"],
      additionCarry: true,
      subtractionBorrow: true,
    },
    advanced: {
      recommendedTypes: ["addition", "subtraction", "multiplication", "division", "modulo", "expression"],
      additionMax: 10000,
      subtractionMax: 10000,
      multiplicationMax: 40,
      divisionDivisorMax: 18,
      divisionQuotientMax: 30,
      moduloDivisorMax: 15,
      expressionSteps: 3,
      expressionOps: ["+", "-", "×", "÷"],
      additionCarry: true,
      subtractionBorrow: true,
    },
    challenge: {
      recommendedTypes: ["addition", "subtraction", "multiplication", "division", "modulo", "expression"],
      additionMax: 20000,
      subtractionMax: 20000,
      multiplicationMax: 50,
      divisionDivisorMax: 20,
      divisionQuotientMax: 36,
      moduloDivisorMax: 18,
      expressionSteps: 3,
      expressionOps: ["+", "-", "×", "÷"],
      additionCarry: true,
      subtractionBorrow: true,
    },
  },
  grade5: {
    label: "五年级",
    hint: "支持更大数值和高频混合题，适合整页训练与 PDF 打印。",
    basic: {
      recommendedTypes: ["addition", "subtraction", "multiplication", "division", "expression"],
      additionMax: 5000,
      subtractionMax: 5000,
      multiplicationMax: 30,
      divisionDivisorMax: 18,
      divisionQuotientMax: 30,
      moduloDivisorMax: 12,
      expressionSteps: 3,
      expressionOps: ["+", "-", "×", "÷"],
      additionCarry: true,
      subtractionBorrow: true,
    },
    standard: {
      recommendedTypes: ["addition", "subtraction", "multiplication", "division", "modulo", "expression"],
      additionMax: 10000,
      subtractionMax: 10000,
      multiplicationMax: 50,
      divisionDivisorMax: 20,
      divisionQuotientMax: 40,
      moduloDivisorMax: 15,
      expressionSteps: 3,
      expressionOps: ["+", "-", "×", "÷"],
      additionCarry: true,
      subtractionBorrow: true,
    },
    advanced: {
      recommendedTypes: ["addition", "subtraction", "multiplication", "division", "modulo", "expression"],
      additionMax: 50000,
      subtractionMax: 50000,
      multiplicationMax: 80,
      divisionDivisorMax: 25,
      divisionQuotientMax: 50,
      moduloDivisorMax: 18,
      expressionSteps: 3,
      expressionOps: ["+", "-", "×", "÷"],
      additionCarry: true,
      subtractionBorrow: true,
    },
    challenge: {
      recommendedTypes: ["addition", "subtraction", "multiplication", "division", "modulo", "expression"],
      additionMax: 100000,
      subtractionMax: 100000,
      multiplicationMax: 99,
      divisionDivisorMax: 30,
      divisionQuotientMax: 60,
      moduloDivisorMax: 20,
      expressionSteps: 3,
      expressionOps: ["+", "-", "×", "÷"],
      additionCarry: true,
      subtractionBorrow: true,
    },
  },
};

const app = {
  papers: [],
};

const elements = {
  difficultyLevel: document.querySelector("#difficultyLevel"),
  emptyState: document.querySelector("#emptyState"),
  exportPdfButton: document.querySelector("#exportPdfButton"),
  forceRefreshButton: document.querySelector("#forceRefreshButton"),
  generateButton: document.querySelector("#generateButton"),
  gradeHint: document.querySelector("#gradeHint"),
  gradeLevel: document.querySelector("#gradeLevel"),
  mixMode: document.querySelector("#mixMode"),
  pageCount: document.querySelector("#pageCount"),
  paperList: document.querySelector("#paperList"),
  pageTemplate: document.querySelector("#pageTemplate"),
  printBadge: document.querySelector("#printBadge"),
  questionSummary: document.querySelector("#questionSummary"),
  questionTemplate: document.querySelector("#questionTemplate"),
  recommendButton: document.querySelector("#recommendButton"),
  todayLabel: document.querySelector("#todayLabel"),
  typeInputs: [...document.querySelectorAll('.type-chip input[type="checkbox"]')],
  versionLabel: document.querySelector("#versionLabel"),
};

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function sample(list) {
  return list[randomInt(0, list.length - 1)];
}

function getProfile(grade, difficulty) {
  return GRADE_PROFILES[grade][difficulty];
}

function getGradeLabel(grade) {
  return GRADE_PROFILES[grade].label;
}

function getSelectedTypes() {
  return elements.typeInputs.filter((item) => item.checked).map((item) => item.value);
}

function applyRecommendedTypes() {
  const recommendedTypes = getProfile(elements.gradeLevel.value, elements.difficultyLevel.value).recommendedTypes;
  elements.typeInputs.forEach((input) => {
    input.checked = recommendedTypes.includes(input.value);
  });
}

function readSettings() {
  return {
    difficulty: elements.difficultyLevel.value,
    grade: elements.gradeLevel.value,
    mixMode: elements.mixMode.value,
    pageCount: Number(elements.pageCount.value),
    types: getSelectedTypes(),
  };
}

function setVersionLabel() {
  elements.versionLabel.textContent = `版本 ${APP_VERSION}`;
}

function setTodayLabel() {
  const today = new Intl.DateTimeFormat("zh-CN", {
    day: "numeric",
    month: "long",
    weekday: "short",
  }).format(new Date());
  elements.todayLabel.textContent = today;
}

function updateGradeHint() {
  const gradeConfig = GRADE_PROFILES[elements.gradeLevel.value];
  elements.gradeHint.textContent = `${gradeConfig.label} · ${DIFFICULTY_LABELS[elements.difficultyLevel.value]}：${gradeConfig.hint}`;
}

function updateSummary(settings) {
  const totalQuestions = settings.pageCount * QUESTIONS_PER_PAGE;
  const selectedTypes = settings.types.length === 0 ? "未选择题型" : settings.types.map((item) => TYPE_LABELS[item]).join("、");
  elements.questionSummary.textContent = `准备生成 ${settings.pageCount} 页 / ${totalQuestions} 题 · ${selectedTypes}`;
  elements.printBadge.textContent = `${getGradeLabel(settings.grade)} · ${DIFFICULTY_LABELS[settings.difficulty]} · 每页 100 题`;
}

function buildNoCarryAddition(maxNumber) {
  while (true) {
    const ones = randomInt(0, 9);
    const onesPartner = randomInt(0, 9 - ones);
    const tensMax = Math.max(0, Math.min(9, Math.floor(maxNumber / 10)));
    const tens = randomInt(0, tensMax);
    const tensPartner = randomInt(0, tensMax);
    const left = tens * 10 + ones;
    const right = tensPartner * 10 + onesPartner;
    if (left <= maxNumber && right <= maxNumber) {
      return { left, right };
    }
  }
}

function buildNoBorrowSubtraction(maxNumber) {
  while (true) {
    const minuendOnes = randomInt(0, 9);
    const subtrahendOnes = randomInt(0, minuendOnes);
    const tensMax = Math.max(0, Math.min(9, Math.floor(maxNumber / 10)));
    const minuendTens = randomInt(0, tensMax);
    const subtrahendTens = randomInt(0, minuendTens);
    const left = minuendTens * 10 + minuendOnes;
    const right = subtrahendTens * 10 + subtrahendOnes;
    if (left <= maxNumber && right <= maxNumber) {
      return { left, right };
    }
  }
}

function shuffle(list) {
  const clonedList = [...list];
  for (let index = clonedList.length - 1; index > 0; index -= 1) {
    const target = randomInt(0, index);
    [clonedList[index], clonedList[target]] = [clonedList[target], clonedList[index]];
  }
  return clonedList;
}

function createAddition(profile) {
  const pair = profile.additionCarry ? {
    left: randomInt(0, profile.additionMax),
    right: randomInt(0, profile.additionMax),
  } : buildNoCarryAddition(profile.additionMax);
  return `${pair.left} + ${pair.right} = ____`;
}

function createSubtraction(profile) {
  const pair = profile.subtractionBorrow ? (() => {
    const left = randomInt(1, profile.subtractionMax);
    const right = randomInt(0, left);
    return { left, right };
  })() : buildNoBorrowSubtraction(profile.subtractionMax);
  const left = Math.max(pair.left, pair.right);
  const right = Math.min(pair.left, pair.right);
  return `${left} - ${right} = ____`;
}

function createMultiplication(profile) {
  const factorMax = Math.max(2, profile.multiplicationMax);
  const left = randomInt(2, factorMax);
  const right = profile.multiplicationMax > 20 ? randomInt(2, Math.min(12, factorMax)) : randomInt(2, factorMax);
  return `${left} × ${right} = ____`;
}

function createExactDivisionPair(profile) {
  while (true) {
    const divisor = randomInt(2, Math.max(2, profile.divisionDivisorMax));
    const quotient = randomInt(2, Math.max(2, profile.divisionQuotientMax));
    const dividend = divisor * quotient;
    if (dividend <= profile.additionMax) {
      return { divisor, quotient };
    }
  }
}

function createDivision(profile) {
  const { divisor, quotient } = createExactDivisionPair(profile);
  return `${divisor * quotient} ÷ ${divisor} = ____`;
}

function createModulo(profile) {
  const divisor = randomInt(2, Math.max(2, profile.moduloDivisorMax));
  const quotient = randomInt(1, Math.max(1, Math.floor(profile.additionMax / divisor / 2)));
  const remainder = randomInt(1, divisor - 1);
  return `${divisor * quotient + remainder} ÷ ${divisor} 的余数 = ____`;
}

function pickExpressionStep(current, profile) {
  const operators = profile.expressionOps.filter((operator) => {
    if (operator === "÷") {
      return current > 1;
    }
    if (operator === "-") {
      return current > 0;
    }
    if (operator === "+") {
      return current < profile.additionMax;
    }
    if (operator === "×") {
      return current > 0 && current < Math.max(10, Math.floor(profile.additionMax / 2));
    }
    return true;
  });
  const operator = sample(operators.length === 0 ? ["+"] : operators);

  if (operator === "+") {
    const operand = randomInt(1, Math.max(5, Math.floor(profile.additionMax / 3)));
    return { nextValue: current + operand, operand, operator };
  }

  if (operator === "-") {
    const operand = randomInt(1, Math.max(1, current));
    return { nextValue: current - operand, operand, operator };
  }

  if (operator === "×") {
    const operand = randomInt(2, Math.max(2, Math.min(9, profile.multiplicationMax || 9)));
    return { nextValue: current * operand, operand, operator };
  }

  const factors = [];
  for (let divisor = 2; divisor <= Math.min(12, current); divisor += 1) {
    if (current % divisor === 0) {
      factors.push(divisor);
    }
  }
  if (factors.length === 0) {
    return pickExpressionStep(current, profile);
  }
  const operand = sample(factors);
  return { nextValue: current / operand, operand, operator };
}

function createExpression(profile) {
  if (profile.expressionSteps === 0) {
    return createAddition(profile);
  }

  let text = `${randomInt(2, Math.max(5, Math.floor(profile.additionMax / 4)))}`;
  let current = Number(text);

  for (let index = 0; index < profile.expressionSteps; index += 1) {
    const step = pickExpressionStep(current, profile);
    text = `(${text} ${step.operator} ${step.operand})`;
    current = step.nextValue;
  }

  return `${text} = ____`;
}

function createQuestion(type, profile) {
  if (type === "addition") {
    return createAddition(profile);
  }
  if (type === "subtraction") {
    return createSubtraction(profile);
  }
  if (type === "multiplication") {
    return createMultiplication(profile);
  }
  if (type === "division") {
    return createDivision(profile);
  }
  if (type === "modulo") {
    return createModulo(profile);
  }
  return createExpression(profile);
}

function getAvailableTypes(settings, profile) {
  const recommendedTypes = profile.recommendedTypes;
  const selectedTypes = settings.types.filter((type) => {
    if (type === "multiplication" && profile.multiplicationMax === 0) {
      return false;
    }
    if (type === "division" && profile.divisionDivisorMax === 0) {
      return false;
    }
    if (type === "modulo" && profile.moduloDivisorMax === 0) {
      return false;
    }
    if (type === "expression" && profile.expressionSteps === 0) {
      return false;
    }
    return true;
  });

  if (settings.mixMode === "recommended") {
    return recommendedTypes;
  }
  if (settings.mixMode === "balanced") {
    return selectedTypes.length === 0 ? recommendedTypes : selectedTypes;
  }
  return selectedTypes;
}

function buildPaperData(settings) {
  const profile = getProfile(settings.grade, settings.difficulty);
  const availableTypes = getAvailableTypes(settings, profile);
  if (availableTypes.length === 0) {
    return [];
  }

  return Array.from({ length: settings.pageCount }, (_, pageIndex) => {
    const questions = shuffle(Array.from({ length: QUESTIONS_PER_PAGE }, (_, index) => {
      const type = availableTypes[index % availableTypes.length];
      return {
        text: createQuestion(type, profile),
        type,
      };
    }));

    return {
      header: `${getGradeLabel(settings.grade)} · ${DIFFICULTY_LABELS[settings.difficulty]} · ${availableTypes.map((item) => TYPE_LABELS[item]).join("、")}`,
      pageNumber: pageIndex + 1,
      questions,
    };
  });
}

function renderPapers() {
  elements.paperList.replaceChildren();
  elements.emptyState.hidden = app.papers.length !== 0;

  const fragment = document.createDocumentFragment();
  app.papers.forEach((paper) => {
    const page = elements.pageTemplate.content.firstElementChild.cloneNode(true);
    const grid = page.querySelector(".question-grid");
    page.querySelector(".page-subtitle").textContent = paper.header;
    page.querySelector(".page-version").textContent = APP_VERSION;
    page.querySelector(".page-number").textContent = `第 ${paper.pageNumber} 页`;

    const questionFragment = document.createDocumentFragment();
    paper.questions.forEach((question, index) => {
      const item = elements.questionTemplate.content.firstElementChild.cloneNode(true);
      item.querySelector(".question-no").textContent = `${index + 1}.`;
      item.querySelector(".question-text").textContent = question.text;
      questionFragment.appendChild(item);
    });
    grid.appendChild(questionFragment);
    fragment.appendChild(page);
  });
  elements.paperList.appendChild(fragment);
}

function generatePapers() {
  const settings = readSettings();
  const papers = buildPaperData(settings);
  updateGradeHint();
  updateSummary(settings);
  app.papers = papers;
  renderPapers();
}

function exportPdf() {
  window.print();
}

function forceRefresh() {
  const url = new URL(window.location.href);
  url.searchParams.set("refresh", String(Date.now()));
  window.location.replace(url.toString());
}

function bindEvents() {
  elements.generateButton.addEventListener("click", generatePapers);
  elements.exportPdfButton.addEventListener("click", exportPdf);
  elements.forceRefreshButton.addEventListener("click", forceRefresh);
  elements.recommendButton.addEventListener("click", () => {
    applyRecommendedTypes();
    generatePapers();
  });

  [elements.gradeLevel, elements.difficultyLevel].forEach((element) => {
    element.addEventListener("change", () => {
      applyRecommendedTypes();
      generatePapers();
    });
  });

  [elements.pageCount, elements.mixMode].forEach((element) => {
    element.addEventListener("change", generatePapers);
  });

  elements.typeInputs.forEach((input) => {
    input.addEventListener("change", () => {
      if (elements.mixMode.value !== "custom") {
        elements.mixMode.value = "custom";
      }
      generatePapers();
    });
  });
}

setVersionLabel();
setTodayLabel();
applyRecommendedTypes();
bindEvents();
generatePapers();
