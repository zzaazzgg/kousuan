const APP_VERSION = "v2026.04.02.72";
const OPS = ["+", "-", "×", "÷"];

const BLANK_DISTRIBUTION_OPTIONS = [
  ["ratio", "按比例"],
  ["random", "平均随机"],
];

const GLOBAL_ALLOCATION_OPTIONS = [
  ["fixed", "固定题数"],
  ["ratio", "比例补齐"],
];

const ARRANGEMENT_OPTIONS = [
  ["mixed", "随机混排"],
  ["grouped", "同类集中"],
];

const GROUP_TYPE_ORDER = [
  "addition",
  "subtraction",
  "multiplication",
  "division",
  "remainderDivision",
  "mixedOperation",
  "formula",
];

const TYPE_SCHEMAS = {
  addition: {
    label: "加法",
    defaults: {
      leftMin: 0,
      leftMax: 100,
      rightMin: 0,
      rightMax: 100,
      allowCarry: true,
      allowZero: true,
      resultMin: "",
      resultMax: "",
      blankDistribution: "ratio",
      blankResultWeight: 5,
      blankLeftWeight: 0,
      blankRightWeight: 0,
    },
    fields: [
      ["leftMin", "左最小"],
      ["leftMax", "左最大"],
      ["rightMin", "右最小"],
      ["rightMax", "右最大"],
      ["resultMin", "结果最小"],
      ["resultMax", "结果最大"],
    ],
    checks: [
      ["allowCarry", "允许进位"],
      ["allowZero", "允许 0"],
    ],
  },
  subtraction: {
    label: "减法",
    defaults: {
      minuendMin: 0,
      minuendMax: 100,
      subtrahendMin: 0,
      subtrahendMax: 100,
      allowBorrow: true,
      allowZeroResult: true,
      disallowNegative: true,
      resultMin: "",
      resultMax: "",
      blankDistribution: "ratio",
      blankResultWeight: 5,
      blankLeftWeight: 0,
      blankRightWeight: 0,
    },
    fields: [
      ["minuendMin", "被减数最小"],
      ["minuendMax", "被减数最大"],
      ["subtrahendMin", "减数最小"],
      ["subtrahendMax", "减数最大"],
      ["resultMin", "结果最小"],
      ["resultMax", "结果最大"],
    ],
    checks: [
      ["allowBorrow", "允许退位"],
      ["allowZeroResult", "允许结果为 0"],
      ["disallowNegative", "禁止负数"],
    ],
  },
  multiplication: {
    label: "乘法",
    defaults: {
      leftMin: 2,
      leftMax: 9,
      rightMin: 2,
      rightMax: 9,
      allowZero: false,
      allowCarry: true,
      resultMin: "",
      resultMax: "",
      blankDistribution: "ratio",
      blankResultWeight: 5,
      blankLeftWeight: 0,
      blankRightWeight: 0,
    },
    fields: [
      ["leftMin", "被乘数最小"],
      ["leftMax", "被乘数最大"],
      ["rightMin", "乘数最小"],
      ["rightMax", "乘数最大"],
      ["resultMin", "结果最小"],
      ["resultMax", "结果最大"],
    ],
    checks: [
      ["allowZero", "允许 0"],
      ["allowCarry", "允许进位"],
    ],
  },
  division: {
    label: "除法",
    defaults: {
      dividendMin: 10,
      dividendMax: 100,
      divisorMin: 2,
      divisorMax: 9,
      quotientMin: 2,
      quotientMax: 9,
      avoidFraction: true,
      blankDistribution: "ratio",
      blankResultWeight: 5,
      blankLeftWeight: 0,
      blankRightWeight: 0,
    },
    fields: [
      ["dividendMin", "被除数最小"],
      ["dividendMax", "被除数最大"],
      ["divisorMin", "除数最小"],
      ["divisorMax", "除数最大"],
      ["quotientMin", "商最小"],
      ["quotientMax", "商最大"],
    ],
    checks: [["avoidFraction", "不出现分数"]],
  },
  remainderDivision: {
    label: "有余数除法",
    defaults: {
      dividendMin: 10,
      dividendMax: 100,
      divisorMin: 2,
      divisorMax: 9,
      quotientMin: 1,
      quotientMax: 9,
      remainderMin: 1,
      remainderMax: 8,
      blankDistribution: "ratio",
      blankResultWeight: 5,
      blankLeftWeight: 0,
      blankRightWeight: 0,
    },
    fields: [
      ["dividendMin", "被除数最小"],
      ["dividendMax", "被除数最大"],
      ["divisorMin", "除数最小"],
      ["divisorMax", "除数最大"],
      ["quotientMin", "商最小"],
      ["quotientMax", "商最大"],
      ["remainderMin", "余数最小"],
      ["remainderMax", "余数最大"],
    ],
    checks: [],
  },
  formula: {
    label: "竖式计算",
    defaults: {
      leftMin: 2,
      leftMax: 100,
      rightMin: 2,
      rightMax: 20,
      resultMin: "",
      resultMax: "",
      addSubSpaceLines: 4,
      mulDivSpaceLines: 6,
      operators: ["+", "-", "×", "÷"],
    },
    fields: [
      ["leftMin", "数字一最小"],
      ["leftMax", "数字一最大"],
      ["rightMin", "数字二最小"],
      ["rightMax", "数字二最大"],
      ["resultMin", "结果最小"],
      ["resultMax", "结果最大"],
    ],
    checks: [],
  },
  mixedOperation: {
    label: "混合运算",
    defaults: {
      steps: 2,
      showBrackets: true,
      allowNegative: false,
      allowFraction: false,
      operators: ["+", "-", "×", "÷"],
      additionOperandMin: 0,
      additionOperandMax: 100,
      additionResultMin: "",
      additionResultMax: "",
      subtractionMinuendMin: 0,
      subtractionMinuendMax: 100,
      subtractionSubtrahendMin: 0,
      subtractionSubtrahendMax: 100,
      subtractionResultMin: "",
      subtractionResultMax: "",
      multiplicationOperandMin: 2,
      multiplicationOperandMax: 9,
      multiplicationResultMin: "",
      multiplicationResultMax: "",
      divisionDividendMin: 10,
      divisionDividendMax: 100,
      divisionDivisorMin: 2,
      divisionDivisorMax: 9,
      divisionResultMin: 2,
      divisionResultMax: 9,
    },
    fields: [["steps", "运算次数"]],
    checks: [
      ["showBrackets", "出现括号"],
      ["allowNegative", "允许负数"],
      ["allowFraction", "允许分数"],
    ],
  },
};

globalThis.BLANK_DISTRIBUTION_OPTIONS = BLANK_DISTRIBUTION_OPTIONS;
globalThis.GLOBAL_ALLOCATION_OPTIONS = GLOBAL_ALLOCATION_OPTIONS;
globalThis.ARRANGEMENT_OPTIONS = ARRANGEMENT_OPTIONS;
globalThis.GROUP_TYPE_ORDER = GROUP_TYPE_ORDER;

function clone(data) {
  return JSON.parse(JSON.stringify(data));
}

function createId(prefix = "group") {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function createGroup(type, label) {
  return {
    id: createId(type),
    type,
    enabled: false,
    label,
    remark: "",
    fixedCount: 0,
    ratioWeight: 1,
    config: clone(TYPE_SCHEMAS[type].defaults),
  };
}

function buildDefaultState() {
  return {
    layout: {
      paperTitle: "数学练习",
      columns: 4,
      rows: 25,
      perPage: 100,
      pageCount: 1,
      fontSize: 8.1,
      rowGapMm: 1.6,
      autoFillSpacing: true,
      previewZoom: 1,
    },
    distributionMode: "ratio",
    arrangementMode: "mixed",
    groups: [],
  };
}
