const STORAGE_KEYS = {
  settings: "mental_math_current_settings",
  webdav: "mental_math_webdav_settings",
  sidebarWidth: "mental_math_sidebar_width_px",
};

const RANGE_CHECKS = [
  ["leftMin", "leftMax"],
  ["rightMin", "rightMax"],
  ["minuendMin", "minuendMax"],
  ["subtrahendMin", "subtrahendMax"],
  ["dividendMin", "dividendMax"],
  ["divisorMin", "divisorMax"],
  ["quotientMin", "quotientMax"],
  ["remainderMin", "remainderMax"],
  ["resultMin", "resultMax"],
  ["additionOperandMin", "additionOperandMax"],
  ["additionLeftMin", "additionLeftMax"],
  ["additionRightMin", "additionRightMax"],
  ["additionResultMin", "additionResultMax"],
  ["subtractionMinuendMin", "subtractionMinuendMax"],
  ["subtractionSubtrahendMin", "subtractionSubtrahendMax"],
  ["subtractionResultMin", "subtractionResultMax"],
  ["multiplicationOperandMin", "multiplicationOperandMax"],
  ["multiplicationLeftMin", "multiplicationLeftMax"],
  ["multiplicationRightMin", "multiplicationRightMax"],
  ["multiplicationResultMin", "multiplicationResultMax"],
  ["divisionDividendMin", "divisionDividendMax"],
  ["divisionDivisorMin", "divisionDivisorMax"],
  ["divisionResultMin", "divisionResultMax"],
  ["divisionQuotientMin", "divisionQuotientMax"],
];

function loadWebDavSettings() {
  try {
    return {
      url: "",
      username: "",
      password: "",
      filePath: "mental-math-settings.json",
      ...(JSON.parse(localStorage.getItem(STORAGE_KEYS.webdav) || "{}")),
    };
  } catch {
    return { url: "", username: "", password: "", filePath: "mental-math-settings.json" };
  }
}

function loadPersistedSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.settings);
    if (!raw) return buildDefaultState();
    return normalizeImportedState(JSON.parse(raw));
  } catch {
    return buildDefaultState();
  }
}

const state = {
  ...loadPersistedSettings(),
  webdav: loadWebDavSettings(),
};

const viewState = {
  openSettingsGroupId: null,
};

const elements = {
  allocationAddButtons: document.querySelector("#allocationAddButtons"),
  allocationConfigurator: document.querySelector("#allocationConfigurator"),
  allocationDetail: document.querySelector("#allocationDetail"),
  allocationStatus: document.querySelector("#allocationStatus"),
  arrangementModeGroup: document.querySelector("#arrangementModeGroup"),
  configToolStatus: document.querySelector("#configToolStatus"),
  distributionModeGroup: document.querySelector("#distributionModeGroup"),
  emptyState: document.querySelector("#emptyState"),
  errorBanner: document.querySelector("#errorBanner"),
  exportPdfButton: document.querySelector("#exportPdfButton"),
  exportSettingsButton: document.querySelector("#exportSettingsButton"),
  forceRefreshButton: document.querySelector("#forceRefreshButton"),
  fixedCountLabel: document.querySelector("#fixedCountLabel"),
  generateButton: document.querySelector("#generateButton"),
  importSettingsButton: document.querySelector("#importSettingsButton"),
  importSettingsInput: document.querySelector("#importSettingsInput"),
  layoutColumns: document.querySelector("#layoutColumns"),
  layoutFontSize: document.querySelector("#layoutFontSize"),
  layoutPageCount: document.querySelector("#layoutPageCount"),
  layoutPerPage: document.querySelector("#layoutPerPage"),
  layoutRowGap: document.querySelector("#layoutRowGap"),
  layoutAutoFillSpacing: document.querySelector("#layoutAutoFillSpacing"),
  layoutRows: document.querySelector("#layoutRows"),
  paperTitleInput: document.querySelector("#paperTitleInput"),
  layoutSummaryLabel: document.querySelector("#layoutSummaryLabel"),
  pageBadge: document.querySelector("#pageBadge"),
  pageTemplate: document.querySelector("#pageTemplate"),
  paperList: document.querySelector("#paperList"),
  sidebar: document.querySelector(".mm-sidebar"),
  previewTitle: document.querySelector("#previewTitle"),
  previewZoomOut: document.querySelector("#previewZoomOut"),
  previewZoomIn: document.querySelector("#previewZoomIn"),
  previewZoomFit: document.querySelector("#previewZoomFit"),
  previewZoomReset: document.querySelector("#previewZoomReset"),
  previewZoomLabel: document.querySelector("#previewZoomLabel"),
  questionTemplate: document.querySelector("#questionTemplate"),
  ratioCountLabel: document.querySelector("#ratioCountLabel"),
  summaryLabel: document.querySelector("#summaryLabel"),
  settingsDetails: document.querySelector(".mm-settings"),
  versionLabel: document.querySelector("#versionLabel"),
  printPreviewButton: document.querySelector("#printPreviewButton"),
  printPreviewCss: document.querySelector("#printPreviewCss"),
  webdavDownloadButton: document.querySelector("#webdavDownloadButton"),
  webdavFilePath: document.querySelector("#webdavFilePath"),
  webdavPassword: document.querySelector("#webdavPassword"),
  webdavUploadButton: document.querySelector("#webdavUploadButton"),
  webdavUrl: document.querySelector("#webdavUrl"),
  webdavUsername: document.querySelector("#webdavUsername"),
  sidebarResizer: document.querySelector("#sidebarResizer"),
  workspace: document.querySelector(".mm-workspace"),
};

function setPrintPreviewMode(enabled) {
  document.body.classList.toggle("is-print-preview", enabled);
  if (elements.printPreviewCss) elements.printPreviewCss.disabled = !enabled;
  if (elements.settingsDetails) elements.settingsDetails.open = false;
  if (elements.printPreviewButton) elements.printPreviewButton.textContent = enabled ? "退出预览" : "打印预览";
  applyLayoutCssVars();
  if (enabled) scheduleFitQuestions();
}

function nextFrame(times = 1) {
  return new Promise((resolve) => {
    const step = (remaining) => {
      if (remaining <= 0) resolve();
      else requestAnimationFrame(() => step(remaining - 1));
    };
    step(times);
  });
}

async function prepareForPrint() {
  applyLayoutCssVars();
  scheduleFitQuestions();
  await nextFrame(2);
  fitQuestionTextToBox();
}

function shuffle(list) {
  return [...list].sort(() => Math.random() - 0.5);
}

function getGroupsSorted(groups = state.groups) {
  const typeIndex = new Map(GROUP_TYPE_ORDER.map((type, index) => [type, index]));
  return (groups || [])
    .map((group, index) => ({ group, index }))
    .sort((left, right) => {
      const leftType = typeIndex.has(left.group.type) ? typeIndex.get(left.group.type) : Number.POSITIVE_INFINITY;
      const rightType = typeIndex.has(right.group.type) ? typeIndex.get(right.group.type) : Number.POSITIVE_INFINITY;
      if (leftType !== rightType) return leftType - rightType;
      return left.index - right.index;
    })
    .map(({ group }) => group);
}

function normalizeKeyNumber(value) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return String(value);
  if (Math.abs(numeric - Math.round(numeric)) < 1e-9) return String(Math.round(numeric));
  return String(Number(numeric.toFixed(6)));
}

function canonicalizeEquationKey(text) {
  const normalized = String(text).replace(/\s+/g, " ").trim();
  if (!normalized) return "";

  // Ignore remainder-division form (contains "……") for now.
  if (normalized.includes("……")) return normalized;

  const match = normalized.match(/^(____|-?\d+(?:\.\d+)?)\s*([+\-×÷])\s*(____|-?\d+(?:\.\d+)?)\s*=\s*(____|-?\d+(?:\.\d+)?)$/);
  if (!match) return normalized;

  const [, rawLeft, op, rawRight, rawResult] = match;
  const parse = (token) => (token === "____" ? null : Number(token));
  let left = parse(rawLeft);
  let right = parse(rawRight);
  let result = parse(rawResult);

  const fillMissing = () => {
    if (op === "+") {
      if (result === null && left !== null && right !== null) result = left + right;
      if (left === null && right !== null && result !== null) left = result - right;
      if (right === null && left !== null && result !== null) right = result - left;
      return;
    }
    if (op === "-") {
      if (result === null && left !== null && right !== null) result = left - right;
      if (left === null && right !== null && result !== null) left = right + result;
      if (right === null && left !== null && result !== null) right = left - result;
      return;
    }
    if (op === "×") {
      if (result === null && left !== null && right !== null) result = left * right;
      if (left === null && right !== null && result !== null && right !== 0) left = result / right;
      if (right === null && left !== null && result !== null && left !== 0) right = result / left;
      return;
    }
    if (op === "÷") {
      if (result === null && left !== null && right !== null && right !== 0) result = left / right;
      if (left === null && right !== null && result !== null) left = right * result;
      if (right === null && left !== null && result !== null && result !== 0) right = left / result;
    }
  };

  fillMissing();

  if (![left, right, result].every((value) => value !== null && Number.isFinite(value))) return normalized;

  const commutative = op === "+" || op === "×";
  let a = left;
  let b = right;
  if (commutative && a > b) [a, b] = [b, a];
  return `eq:${op}:${normalizeKeyNumber(a)}:${normalizeKeyNumber(b)}:${normalizeKeyNumber(result)}`;
}

function questionKey(question) {
  if (typeof question === "string") return canonicalizeEquationKey(question);
  if (!question || typeof question !== "object") return String(question);
  if (question.kind === "text" && typeof question.text === "string") return canonicalizeEquationKey(question.text);
  if (question.kind === "formula" && typeof question.prompt === "string") {
    return canonicalizeEquationKey(`${question.prompt} ____`);
  }
  try {
    return `obj:${JSON.stringify(question)}`;
  } catch {
    return `obj:${String(question)}`;
  }
}

function buildUniqueQuestions(count, buildFn, usedKeys, attemptsPerQuestion = 220) {
  const output = [];
  for (let index = 0; index < count; index += 1) {
    let next = null;
    let key = null;
    for (let attempt = 0; attempt < attemptsPerQuestion; attempt += 1) {
      next = buildFn(index);
      key = questionKey(next);
      if (!usedKeys.has(key)) break;
    }
    usedKeys.add(key);
    output.push(next);
  }
  return output;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll("\"", "&quot;")
    .replaceAll("'", "&#39;");
}

function getFontSizePt() {
  const value = Number(state.layout.fontSize);
  if (!Number.isFinite(value)) return 8.1;
  return Math.min(16, Math.max(6, value));
}

function getRowGapMm() {
  const value = Number(state.layout.rowGapMm);
  if (!Number.isFinite(value)) return 1.6;
  return Math.min(20, Math.max(0, value));
}

function getPreviewZoom() {
  const value = Number(state.layout.previewZoom);
  if (!Number.isFinite(value)) return 1;
  return Math.min(2, Math.max(0.4, value));
}

function clampPreviewZoom(value) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return 1;
  return Math.min(2, Math.max(0.4, numeric));
}

function setPreviewZoom(value) {
  state.layout.previewZoom = clampPreviewZoom(value);
}

function applyPreviewZoom() {
  if (!elements.paperList) return;
  const zoom = getPreviewZoom();
  elements.paperList.style.zoom = String(zoom);
  if (elements.previewZoomLabel) elements.previewZoomLabel.textContent = `${Math.round(zoom * 100)}%`;
}

function fitPreviewToPage() {
  if (!elements.paperList) return;
  const page = elements.paperList.querySelector(".question-page");
  if (!page) return;

  const previousZoom = elements.paperList.style.zoom;
  elements.paperList.style.zoom = "1";

  const width = Number.parseFloat(page.style.width) || page.getBoundingClientRect().width;
  const height = Number.parseFloat(page.style.minHeight) || Math.round(width * 297 / 210);
  const computed = getComputedStyle(elements.paperList);
  const paddingX = Number.parseFloat(computed.paddingLeft) + Number.parseFloat(computed.paddingRight);
  const paddingY = Number.parseFloat(computed.paddingTop) + Number.parseFloat(computed.paddingBottom);
  const availableWidth = Math.max(0, elements.paperList.clientWidth - paddingX);
  const availableHeight = Math.max(0, elements.paperList.clientHeight - paddingY);

  elements.paperList.style.zoom = previousZoom;

  if (!width || !height || !availableWidth || !availableHeight) return;
  const fit = Math.min(availableWidth / width, availableHeight / height) * 0.98;
  setPreviewZoom(fit);
  applyPreviewZoom();
  persistCurrentSettings();
}

function applyLayoutCssVars() {
  document.documentElement.style.setProperty("--mm-question-font-size", `${getFontSizePt()}pt`);
  document.documentElement.style.setProperty("--mm-question-row-gap", `${getRowGapMm()}mm`);
  document.body.classList.toggle("is-auto-fill-spacing", Boolean(state.layout.autoFillSpacing));
  applyPreviewZoom();
}

function getTotalQuestions() {
  return state.layout.pageCount * state.layout.perPage;
}

function getLayoutCapacity() {
  return state.layout.columns * state.layout.rows;
}

function getGroupsByType(type) {
  return state.groups.filter((group) => group.type === type);
}

function findGroup(groupId) {
  return state.groups.find((group) => group.id === groupId);
}

function getAlphabetSuffix(index) {
  let value = index + 1;
  let suffix = "";
  while (value > 0) {
    value -= 1;
    suffix = String.fromCharCode(65 + (value % 26)) + suffix;
    value = Math.floor(value / 26);
  }
  return suffix;
}

function syncGroupLabels(groups = state.groups) {
  GROUP_TYPE_ORDER.forEach((type) => {
    const sameTypeGroups = groups.filter((group) => group.type === type);
    if (sameTypeGroups.length === 1) {
      sameTypeGroups[0].label = TYPE_SCHEMAS[type].label;
      return;
    }
    sameTypeGroups.forEach((group, index) => {
      group.label = `${TYPE_SCHEMAS[type].label} ${getAlphabetSuffix(index)}`;
    });
  });
  return groups;
}

function getNextGroupLabel(type) {
  const count = getGroupsByType(type).length;
  return count === 0 ? TYPE_SCHEMAS[type].label : `${TYPE_SCHEMAS[type].label} ${getAlphabetSuffix(count)}`;
}

function mergeGroupConfig(type, config = {}) {
  return { ...clone(TYPE_SCHEMAS[type].defaults), ...config };
}

function renderRadioGroup(options, currentValue, name, attr) {
  return options.map(([value, label]) => `
    <label class="radio-chip">
      <input type="radio" name="${name}" ${attr}="${value}" ${currentValue === value ? "checked" : ""} />
      <span class="chip-label">${label}</span>
    </label>
  `).join("");
}

function renderField(groupId, [key, label], value) {
  return `<label class="field"><span>${label}</span><input data-group-id="${groupId}" data-config-field="${key}" type="number" value="${value}" /></label>`;
}

function renderChecks(groupId, checks, config) {
  return checks.map(([key, label]) => `
    <label class="field bool-field">
      <input data-group-id="${groupId}" data-config-field="${key}" type="checkbox" ${config[key] ? "checked" : ""} />
      <span>${label}</span>
    </label>
  `).join("");
}

function renderOperators(group) {
  return `
    <div class="field field-block">
      <span>允许运算符</span>
      <div class="operator-group">
        ${OPS.map((op) => `
          <label class="operator-chip">
            <input data-group-id="${group.id}" data-op="${op}" type="checkbox" ${group.config.operators.includes(op) ? "checked" : ""} />
            <span class="chip-label">${op}</span>
          </label>
        `).join("")}
      </div>
    </div>
  `;
}

function renderAllocationConfigurator(counts = {}) {
  elements.allocationConfigurator.replaceChildren();
  if (state.groups.length === 0) {
    const empty = document.createElement("div");
    empty.className = "allocation-empty";
    empty.textContent = "添加题型后，在这里统一设置固定题数或比例权重。";
    elements.allocationConfigurator.appendChild(empty);
    return;
  }

  const fragment = document.createDocumentFragment();
  getGroupsSorted().forEach((group) => {
    const schema = TYPE_SCHEMAS[group.type];
    const row = document.createElement("article");
    row.className = `allocation-row${group.enabled ? "" : " is-disabled"}`;
    const countLabel = state.distributionMode === "fixed" ? `每页 ${counts[group.id] || 0} 题` : `已分配 ${counts[group.id] || 0} 题`;
    row.innerHTML = `
      <div class="allocation-row-line">
	        <label class="toggle allocation-toggle" aria-label="启用题型">
	          <input class="allocation-enabled" data-group-id="${group.id}" data-group-field="enabled" type="checkbox" ${group.enabled ? "checked" : ""} />
	          <span class="toggle-track"></span>
	          <span class="toggle-mark"></span>
	        </label>
	
	        <span class="group-type-badge">${group.label}</span>
	
	        <input class="allocation-remark-input" data-group-id="${group.id}" data-group-field="remark" type="text" value="${escapeHtml(group.remark || "")}" placeholder="备注（可选）" aria-label="备注" />
	
	        <span class="allocation-row-count">${countLabel}</span>
	        <label class="allocation-mini" aria-label="固定题数">
	          <span>固定</span>
	          <input data-group-id="${group.id}" data-group-field="fixedCount" type="number" min="0" step="1" value="${group.fixedCount}" ${state.distributionMode !== "fixed" ? "disabled" : ""} />
	        </label>
	        <label class="allocation-mini" aria-label="比例权重">
	          <span>权重</span>
	          <input data-group-id="${group.id}" data-group-field="ratioWeight" type="number" min="1" step="1" value="${group.ratioWeight}" ${state.distributionMode !== "ratio" ? "disabled" : ""} />
	        </label>
	
	        <div class="allocation-row-actions">
	          <button class="allocation-settings-button" data-group-id="${group.id}" data-toggle-settings-id="${group.id}" type="button">${viewState.openSettingsGroupId === group.id ? "收起" : "设置"}</button>
	          <button class="allocation-remove-button" data-group-id="${group.id}" data-remove-group-id="${group.id}" type="button">删除</button>
	        </div>
	      </div>
	    `;
    if (viewState.openSettingsGroupId === group.id) {
      const panel = document.createElement("section");
      panel.className = "allocation-settings-panel";
      panel.innerHTML = `<div class="advanced-fields allocation-settings-fields">${buildGroupFields(group, schema).join("")}</div>`;
      row.appendChild(panel);
    }
    fragment.appendChild(row);
  });
  elements.allocationConfigurator.appendChild(fragment);
}

function renderBlankControls(group) {
  if (!("blankDistribution" in group.config)) return "";
  return `
    <div class="field field-block span-2">
      <span>填空位置</span>
      <div class="blank-grid">
        <label class="field">
          <span>分配方式</span>
          <select data-group-id="${group.id}" data-config-field="blankDistribution">
            ${BLANK_DISTRIBUTION_OPTIONS.map(([value, label]) => `<option value="${value}" ${group.config.blankDistribution === value ? "selected" : ""}>${label}</option>`).join("")}
          </select>
        </label>
        <label class="field">
          <span>结果填空比例</span>
          <input data-group-id="${group.id}" data-config-field="blankResultWeight" type="number" value="${group.config.blankResultWeight}" />
        </label>
        <label class="field">
          <span>左项填空比例</span>
          <input data-group-id="${group.id}" data-config-field="blankLeftWeight" type="number" value="${group.config.blankLeftWeight}" />
        </label>
        <label class="field">
          <span>右项填空比例</span>
          <input data-group-id="${group.id}" data-config-field="blankRightWeight" type="number" value="${group.config.blankRightWeight}" />
        </label>
      </div>
      <small class="field-hint">${group.config.blankDistribution === "random" ? "平均随机时会在左项、右项、结果之间平均分布。" : "比例越大越容易生成该类填空；填 0 表示不出该类题。"}</small>
    </div>
  `;
}

function renderAllocationAddButtons() {
  elements.allocationAddButtons.innerHTML = GROUP_TYPE_ORDER.map((type) => `
    <button class="add-group-button" data-add-type="${type}" type="button">添加${TYPE_SCHEMAS[type].label}</button>
  `).join("");
}

function renderGlobalControls() {
  elements.paperTitleInput.value = state.layout.paperTitle || "";
  elements.layoutColumns.value = String(state.layout.columns);
  elements.layoutRows.value = String(state.layout.rows);
  elements.layoutPerPage.value = String(state.layout.perPage);
  elements.layoutPageCount.value = String(state.layout.pageCount);
  if (elements.layoutFontSize) elements.layoutFontSize.value = String(getFontSizePt());
  if (elements.layoutRowGap) elements.layoutRowGap.value = String(getRowGapMm());
  if (elements.layoutAutoFillSpacing) elements.layoutAutoFillSpacing.checked = Boolean(state.layout.autoFillSpacing);
  elements.distributionModeGroup.innerHTML = renderRadioGroup(GLOBAL_ALLOCATION_OPTIONS, state.distributionMode, "distribution-mode", "data-distribution-mode");
  elements.arrangementModeGroup.innerHTML = renderRadioGroup(ARRANGEMENT_OPTIONS, state.arrangementMode, "arrangement-mode", "data-arrangement-mode");
  elements.previewTitle.textContent = `${state.layout.columns} 列 × ${state.layout.rows} 行，${state.arrangementMode === "grouped" ? "同类集中" : "随机混排"}`;
  applyPreviewZoom();
}

function renderFormulaSpaceControls(group) {
  return `
    <div class="field field-block span-2 mixed-section">
      <div class="mixed-section-grid">
        <label class="field">
          <span>加减空白行数</span>
          <input data-group-id="${group.id}" data-config-field="addSubSpaceLines" type="number" min="2" max="10" step="1" value="${group.config.addSubSpaceLines}" />
        </label>
        <label class="field">
          <span>乘除空白行数</span>
          <input data-group-id="${group.id}" data-config-field="mulDivSpaceLines" type="number" min="2" max="12" step="1" value="${group.config.mulDivSpaceLines}" />
        </label>
      </div>
    </div>
  `;
}

function renderMixedSection(group, fields, checks, active) {
  return `
    <div class="field field-block span-2 mixed-section${active ? "" : " is-inactive"}">
      <div class="mixed-section-grid">
        ${fields.map((field) => renderField(group.id, field, group.config[field[0]])).join("")}
        ${renderChecks(group.id, checks, group.config)}
      </div>
    </div>
  `;
}

function renderMixedOperationFields(group) {
  const activeOps = new Set(group.config.operators);
  return [
    renderOperators(group),
    renderField(group.id, ["steps", "运算次数"], group.config.steps),
    renderChecks(group.id, TYPE_SCHEMAS.mixedOperation.checks, group.config),
    renderMixedSection(group, [
      ["additionOperandMin", "加数最小"],
      ["additionOperandMax", "加数最大"],
      ["additionResultMin", "结果最小"],
      ["additionResultMax", "结果最大"],
    ], [], activeOps.has("+")),
    renderMixedSection(group, [
      ["subtractionMinuendMin", "被减数最小"],
      ["subtractionMinuendMax", "被减数最大"],
      ["subtractionSubtrahendMin", "减数最小"],
      ["subtractionSubtrahendMax", "减数最大"],
      ["subtractionResultMin", "结果最小"],
      ["subtractionResultMax", "结果最大"],
    ], [], activeOps.has("-")),
    renderMixedSection(group, [
      ["multiplicationOperandMin", "乘数最小"],
      ["multiplicationOperandMax", "乘数最大"],
      ["multiplicationResultMin", "乘积最小"],
      ["multiplicationResultMax", "乘积最大"],
    ], [], activeOps.has("×")),
    renderMixedSection(group, [
      ["divisionDividendMin", "被除数最小"],
      ["divisionDividendMax", "被除数最大"],
      ["divisionDivisorMin", "除数最小"],
      ["divisionDivisorMax", "除数最大"],
      ["divisionResultMin", "结果最小"],
      ["divisionResultMax", "结果最大"],
    ], [], activeOps.has("÷")),
  ].filter(Boolean);
}

function buildGroupFields(group, schema) {
  if (group.type === "mixedOperation") return renderMixedOperationFields(group);

  const fields = [
    renderBlankControls(group),
    ...schema.fields.map((field) => renderField(group.id, field, group.config[field[0]])),
    renderChecks(group.id, schema.checks, group.config),
  ].filter(Boolean);

  if (group.type === "formula" || group.type === "mixedOperation") fields.splice(1, 0, renderOperators(group));
  if (group.type === "formula") fields.push(renderFormulaSpaceControls(group));
  return fields;
}

function escapeCssAttr(value) {
  return String(value).replace(/\\/g, "\\\\").replace(/"/g, "\\\"");
}

function captureActiveElement() {
  const el = document.activeElement;
  if (!el || el === document.body || el === document.documentElement) return null;
  if (!(el instanceof HTMLElement)) return null;

  const { groupId, groupField, configField, op, toggleSettingsId, removeGroupId } = el.dataset || {};
  const id = el.id || "";
  if (!id && !groupId && !toggleSettingsId && !removeGroupId) return null;

  const snapshot = {
    id: id || null,
    tag: el.tagName.toLowerCase(),
    type: el.getAttribute("type") || null,
    groupId: groupId || null,
    groupField: groupField || null,
    configField: configField || null,
    op: op || null,
    toggleSettingsId: toggleSettingsId || null,
    removeGroupId: removeGroupId || null,
  };

  if (typeof el.selectionStart === "number") snapshot.selectionStart = el.selectionStart;
  if (typeof el.selectionEnd === "number") snapshot.selectionEnd = el.selectionEnd;
  return snapshot;
}

function findActiveElement(snapshot) {
  if (!snapshot) return null;
  if (snapshot.id) return document.getElementById(snapshot.id);

  const parts = [];
  if (snapshot.groupId) parts.push(`[data-group-id="${escapeCssAttr(snapshot.groupId)}"]`);
  if (snapshot.groupField) parts.push(`[data-group-field="${escapeCssAttr(snapshot.groupField)}"]`);
  if (snapshot.configField) parts.push(`[data-config-field="${escapeCssAttr(snapshot.configField)}"]`);
  if (snapshot.op) parts.push(`[data-op="${escapeCssAttr(snapshot.op)}"]`);
  if (snapshot.toggleSettingsId) parts.push(`[data-toggle-settings-id="${escapeCssAttr(snapshot.toggleSettingsId)}"]`);
  if (snapshot.removeGroupId) parts.push(`[data-remove-group-id="${escapeCssAttr(snapshot.removeGroupId)}"]`);
  if (!parts.length) return null;

  return document.querySelector(parts.join(""));
}

function focusWithoutScroll(element) {
  if (!element || !(element instanceof HTMLElement)) return;
  try {
    element.focus({ preventScroll: true });
  } catch {
    element.focus();
  }
}

function captureUiState() {
  return {
    sidebarScrollTop: elements.sidebar ? elements.sidebar.scrollTop : 0,
    previewScrollTop: elements.paperList ? elements.paperList.scrollTop : 0,
    activeElement: captureActiveElement(),
  };
}

function restoreUiState(uiState) {
  if (!uiState) return;
  if (elements.sidebar) elements.sidebar.scrollTop = uiState.sidebarScrollTop || 0;
  if (elements.paperList) elements.paperList.scrollTop = uiState.previewScrollTop || 0;

  const active = findActiveElement(uiState.activeElement);
  if (active) {
    focusWithoutScroll(active);
    if (elements.sidebar) elements.sidebar.scrollTop = uiState.sidebarScrollTop || 0;
    if (elements.paperList) elements.paperList.scrollTop = uiState.previewScrollTop || 0;
    if (typeof uiState.activeElement?.selectionStart === "number" && typeof active.selectionStart === "number") {
      try {
        active.setSelectionRange(uiState.activeElement.selectionStart, uiState.activeElement.selectionEnd ?? uiState.activeElement.selectionStart);
      } catch {
        // ignore selection restore failures (e.g. number inputs)
      }
    }
  }

  requestAnimationFrame(() => {
    if (elements.sidebar) elements.sidebar.scrollTop = uiState.sidebarScrollTop || 0;
    if (elements.paperList) elements.paperList.scrollTop = uiState.previewScrollTop || 0;
    requestAnimationFrame(() => {
      if (elements.sidebar) elements.sidebar.scrollTop = uiState.sidebarScrollTop || 0;
      if (elements.paperList) elements.paperList.scrollTop = uiState.previewScrollTop || 0;
    });
  });
}

function showToolStatus(message, type = "info") {
  elements.configToolStatus.textContent = message;
  elements.configToolStatus.dataset.state = type;
}

function persistWebDavSettings() {
  localStorage.setItem(STORAGE_KEYS.webdav, JSON.stringify(state.webdav));
}

function persistCurrentSettings() {
  localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(serializeSettings()));
}

function loadSidebarWidth() {
  const raw = localStorage.getItem(STORAGE_KEYS.sidebarWidth);
  const value = Number(raw);
  if (!Number.isFinite(value)) return null;
  return Math.round(value);
}

function persistSidebarWidth(value) {
  localStorage.setItem(STORAGE_KEYS.sidebarWidth, String(Math.round(value)));
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function initSidebarResizer() {
  if (!elements.sidebarResizer || !elements.workspace) return;

  const applyWidth = (width) => {
    elements.workspace.style.setProperty("--mm-sidebar-width", `${Math.round(width)}px`);
  };

  const saved = loadSidebarWidth();
  if (saved) applyWidth(saved);

  const minSidebar = 320;
  const minPreview = 360;
  const resizerWidth = 14;

  let dragging = false;
  let startX = 0;
  let startWidth = 0;

  const onPointerMove = (event) => {
    if (!dragging) return;
    const rect = elements.workspace.getBoundingClientRect();
    const maxSidebar = Math.max(minSidebar, rect.width - minPreview - resizerWidth);
    const next = clamp(startWidth + (event.clientX - startX), minSidebar, maxSidebar);
    applyWidth(next);
  };

  const stopDragging = () => {
    if (!dragging) return;
    dragging = false;
    document.body.classList.remove("is-resizing");
    const width = parseFloat(getComputedStyle(elements.workspace).getPropertyValue("--mm-sidebar-width"));
    if (Number.isFinite(width)) persistSidebarWidth(width);
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerup", stopDragging);
    window.removeEventListener("pointercancel", stopDragging);
  };

  elements.sidebarResizer.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    const rect = elements.workspace.getBoundingClientRect();
    if (!rect.width) return;
    dragging = true;
    startX = event.clientX;
    startWidth = elements.workspace.querySelector(".mm-sidebar")?.getBoundingClientRect().width || 420;
    document.body.classList.add("is-resizing");
    elements.sidebarResizer.setPointerCapture?.(event.pointerId);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", stopDragging);
    window.addEventListener("pointercancel", stopDragging);
  });
}

function sanitizeGroup(rawGroup, index = 0) {
  const schema = TYPE_SCHEMAS[rawGroup.type];
  if (!schema) return null;
  return {
    id: rawGroup.id || createId(rawGroup.type),
    type: rawGroup.type,
    enabled: rawGroup.enabled !== false,
    label: rawGroup.label || `${schema.label}${index ? ` ${index + 1}` : ""}`,
    remark: rawGroup.remark || "",
    fixedCount: Math.max(0, +rawGroup.fixedCount || 0),
    ratioWeight: Math.max(1, +rawGroup.ratioWeight || 1),
    config: mergeGroupConfig(rawGroup.type, rawGroup.config),
  };
}

function normalizeLegacyPayload(payload) {
  if (!payload?.types) return buildDefaultState();
  const nextState = buildDefaultState();
  nextState.layout.pageCount = Math.max(1, +payload.pageCount || 1);
  nextState.groups = GROUP_TYPE_ORDER
    .map((type) => {
      const config = payload.types[type];
      if (!config || config.enabled === false) return null;
      const group = createGroup(type, TYPE_SCHEMAS[type].label);
      group.fixedCount = Math.max(0, +config.fixedCount || 0);
      group.ratioWeight = Math.max(1, +config.ratioWeight || 1);
      group.enabled = config.enabled !== false;
      group.remark = config.remark || "";
      group.config = mergeGroupConfig(type, config);
      return group;
    })
    .filter(Boolean);
  syncGroupLabels(nextState.groups);
  nextState.distributionMode = nextState.groups.every((group) => group.fixedCount > 0 && group.ratioWeight <= 1) ? "fixed" : "ratio";
  return nextState;
}

function normalizeImportedState(payload) {
  if (payload.groups) {
    const nextState = buildDefaultState();
    nextState.layout = { ...nextState.layout, ...(payload.layout || {}) };
    if (!payload.layout && payload.pageCount) nextState.layout.pageCount = Math.max(1, +payload.pageCount || 1);
    nextState.distributionMode = GLOBAL_ALLOCATION_OPTIONS.some(([value]) => value === payload.distributionMode) ? payload.distributionMode : "ratio";
    nextState.arrangementMode = ARRANGEMENT_OPTIONS.some(([value]) => value === payload.arrangementMode) ? payload.arrangementMode : "mixed";
    nextState.groups = syncGroupLabels((payload.groups || []).map(sanitizeGroup).filter(Boolean));
    return nextState;
  }
  return normalizeLegacyPayload(payload);
}

function serializeSettings() {
  return {
    version: APP_VERSION,
    exportedAt: new Date().toISOString(),
    layout: state.layout,
    distributionMode: state.distributionMode,
    arrangementMode: state.arrangementMode,
    groups: state.groups,
  };
}

function getWebDavCredentials() {
  const username = String(state.webdav.username || "").trim().replace(/[\r\n]+/g, "");
  const password = String(state.webdav.password || "").replace(/[\r\n]+/g, "");
  if (!username) throw new Error("请先填写 WebDAV 用户名。");
  if (!password) throw new Error("请先填写 WebDAV 密码。");
  const encoded = btoa(unescape(encodeURIComponent(`${username}:${password}`)));
  return { username, password, encoded };
}

function applyImportedSettings(payload) {
  const nextState = normalizeImportedState(payload);
  const defaultLayout = buildDefaultState().layout;
  state.layout = {
    paperTitle: typeof nextState.layout.paperTitle === "string" ? nextState.layout.paperTitle : defaultLayout.paperTitle,
    columns: Math.max(2, +nextState.layout.columns || 4),
    rows: Math.max(5, +nextState.layout.rows || 25),
    perPage: Math.max(10, +nextState.layout.perPage || 100),
    pageCount: Math.max(1, +nextState.layout.pageCount || 1),
    fontSize: Math.min(16, Math.max(6, Number(nextState.layout.fontSize ?? defaultLayout.fontSize ?? 8.1) || 8.1)),
    rowGapMm: Math.min(20, Math.max(0, Number(nextState.layout.rowGapMm ?? defaultLayout.rowGapMm ?? 1.6) || 1.6)),
    autoFillSpacing: Boolean(nextState.layout.autoFillSpacing ?? defaultLayout.autoFillSpacing),
    previewZoom: clampPreviewZoom(nextState.layout.previewZoom ?? defaultLayout.previewZoom ?? 1),
  };
  state.distributionMode = nextState.distributionMode;
  state.arrangementMode = nextState.arrangementMode;
  state.groups = nextState.groups;
  renderPages();
}

function exportSettingsToFile() {
  const blob = new Blob([JSON.stringify(serializeSettings(), null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `mental-math-settings-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(url);
  showToolStatus("设置已导出。", "success");
}

async function importSettingsFromFile(file) {
  const text = await file.text();
  applyImportedSettings(JSON.parse(text));
  showToolStatus("设置已导入。", "success");
}

function getWebDavRequestOptions(method, body, extraHeaders = null) {
  const { encoded } = getWebDavCredentials();
  const headers = {
    Authorization: `Basic ${encoded}`,
  };
  if (body != null) headers["Content-Type"] = "application/json";
  if (extraHeaders && typeof extraHeaders === "object") Object.assign(headers, extraHeaders);
  return {
    method,
    mode: "cors",
    cache: "no-store",
    credentials: "omit",
    headers,
    body,
  };
}

function normalizeWebDavBaseUrl(raw) {
  const value = String(raw || "").trim();
  if (!value) throw new Error("请先填写 WebDAV 地址。");
  if (!/^https?:\/\//i.test(value)) throw new Error("WebDAV 地址需要以 http:// 或 https:// 开头。");
  return value.endsWith("/") ? value : `${value}/`;
}

function resolveWebDavBaseUrlForFetch(baseUrl) {
  try {
    const parsed = new URL(baseUrl);
    if (parsed.hostname === "dav.jianguoyun.com") {
      return new URL("/webdav/jianguoyun/", window.location.origin).toString();
    }
  } catch {
    // ignore; caller will handle invalid url
  }
  return baseUrl;
}

function isJianguoyunProxyBaseUrl(baseUrl) {
  return typeof baseUrl === "string" && baseUrl.includes("/webdav/jianguoyun/");
}

function sanitizeWebDavPathSegment(raw) {
  const value = String(raw || "").trim();
  if (!value) return "";
  return value.replace(/[\\/]+/g, "");
}

function sanitizeWebDavFilePath(raw, baseUrl) {
  let value = String(raw || "").trim();
  if (!value) throw new Error("请先填写 WebDAV 文件名。");
  if (/^https?:\/\//i.test(value)) throw new Error("WebDAV 文件名只需要填路径，例如 mental-math-settings.json。");

  value = value.replace(/\\/g, "/").replace(/^\.\/+/, "");

  if (value.includes("..")) throw new Error("WebDAV 文件名不支持 ..。");

  // When using the Jianguoyun proxy, users often paste paths like "/dav/foo.json" or "dav/foo.json".
  const base = String(baseUrl || "");
  if (base.includes("/webdav/jianguoyun/") || base.includes("dav.jianguoyun.com")) {
    value = value.replace(/^\/+/, "");
    value = value.replace(/^webdav\/jianguoyun\//i, "");
    value = value.replace(/^dav\//i, "");
  } else {
    value = value.replace(/^\/+/, "");
  }

  if (!value) throw new Error("WebDAV 文件名不正确。");
  if (value.endsWith("/")) throw new Error("WebDAV 文件名需要以 .json 等文件名结尾，不能以 / 结尾。");
  return value;
}

function buildJianguoyunCandidateTargets({ baseUrl, filePath }) {
  const candidates = [];
  const normalized = String(filePath || "");
  const needsFolder = !normalized.includes("/");

  if (needsFolder) {
    const preferredFolders = ["kousuan", "我的坚果云"];
    preferredFolders.forEach((folder) => {
      const folderBase = new URL(`${encodeURIComponent(folder)}/`, baseUrl).toString();
      candidates.push({
        baseUrl: folderBase,
        targetUrl: new URL(normalized, folderBase).toString(),
        label: `jianguoyun:folder:${folder}`,
      });
    });
  }

  candidates.push({
    baseUrl,
    targetUrl: new URL(normalized, baseUrl).toString(),
    label: "jianguoyun:root",
  });

  return candidates;
}

async function webDavPropfind(url, depth = 1) {
  let response;
  try {
    response = await fetch(url, getWebDavRequestOptions("PROPFIND", null, { Depth: String(depth) }));
  } catch {
    return null;
  }
  if (!response.ok) return null;
  try {
    return await response.text();
  } catch {
    return null;
  }
}

function parseWebDavCollectionNames(xmlText) {
  if (!xmlText) return [];
  const parser = new DOMParser();
  const doc = parser.parseFromString(String(xmlText), "application/xml");
  const responses = Array.from(doc.getElementsByTagNameNS("DAV:", "response"));
  const names = new Set();
  for (const resp of responses) {
    const hasCollection = resp.getElementsByTagNameNS("DAV:", "collection").length > 0;
    if (!hasCollection) continue;
    const hrefNode = resp.getElementsByTagNameNS("DAV:", "href")[0];
    if (!hrefNode) continue;
    const href = String(hrefNode.textContent || "").trim();
    const path = href.split("?")[0].split("#")[0];
    const parts = path.split("/").filter(Boolean);
    const rawName = parts[parts.length - 1];
    if (!rawName) continue;
    let name = rawName;
    try {
      name = decodeURIComponent(rawName);
    } catch {
      // ignore decode errors
    }
    if (!name) continue;
    names.add(name);
  }
  return [...names];
}

function pickPreferredJianguoyunFolder(names) {
  const blacklist = new Set(["dav", "webdav", "jianguoyun", "nutstore"]);
  const filtered = (names || []).filter((name) => name && !blacklist.has(String(name).toLowerCase()));
  if (!filtered.length) return "";
  const preferredOrder = ["kousuan", "我的坚果云", "cloudsync", "sync", "webdav", "keepass"];
  for (const pref of preferredOrder) {
    const match = filtered.find((name) => String(name) === pref || String(name).toLowerCase() === String(pref).toLowerCase());
    if (match) return match;
  }
  return filtered[0];
}

function urlWithPath(sourceUrl, pathname) {
  const url = new URL(sourceUrl);
  url.pathname = pathname;
  url.search = "";
  url.hash = "";
  return url.toString();
}

async function ensureWebDavParentDirectoriesExist(baseUrl, filePath) {
  const normalized = String(filePath || "").replace(/\\/g, "/");
  const parts = normalized.split("/").filter(Boolean);
  if (parts.length <= 1) return;

  const dirParts = parts.slice(0, -1);
  for (let i = 0; i < dirParts.length; i += 1) {
    const dirPath = `${dirParts.slice(0, i + 1).join("/")}/`;
    try {
      const response = await fetch(new URL(dirPath, baseUrl).toString(), getWebDavRequestOptions("MKCOL"));
      if (response.ok || response.status === 405 || response.status === 409) continue;
    } catch {
      // ignore
    }
  }
}

function buildWebDavTarget() {
  const baseRaw = normalizeWebDavBaseUrl(state.webdav.url);
  const resolved = state.webdav?.resolvedBaseUrl;
  const base = typeof resolved === "string" && resolved ? resolved : resolveWebDavBaseUrlForFetch(baseRaw);
  const filePath = sanitizeWebDavFilePath(state.webdav.filePath, base);
  try {
    const targetUrl = new URL(filePath, base).toString();
    return { targetUrl, baseUrl: base, filePath };
  } catch {
    throw new Error("WebDAV 地址或文件名格式不正确。");
  }
}

function explainFailedToFetch({ method, targetUrl }) {
  const pageProtocol = window.location.protocol;
  let targetProtocol = "";
  try {
    targetProtocol = new URL(targetUrl).protocol;
  } catch {
    // ignore
  }

  if (pageProtocol === "https:" && targetProtocol === "http:") {
    return `请求被浏览器拦截（HTTPS 页面不能请求 HTTP 的 WebDAV）。请把 WebDAV 地址改成 https://。`;
  }

  return [
    `请求失败（${method} ${targetUrl}）。浏览器通常会把以下情况都显示为 “Failed to fetch”：`,
    "1) WebDAV 服务器未开启跨域 CORS（需允许 PUT/GET/OPTIONS，并允许 Authorization、Content-Type 头）",
    "2) WebDAV 使用了无效/自签名证书，或被网络/防火墙拦截",
    "3) 地址不通 / DNS / 端口不可达",
    "建议：在浏览器控制台查看 Network 的报错细节（CORS / Mixed Content / 证书）。",
  ].join("\n");
}

async function uploadSettingsToWebDav() {
  const { targetUrl, baseUrl, filePath } = buildWebDavTarget();
  const payload = JSON.stringify(serializeSettings(), null, 2);

  const attempts = isJianguoyunProxyBaseUrl(baseUrl)
    ? buildJianguoyunCandidateTargets({ baseUrl, filePath })
    : [{ baseUrl, targetUrl, label: "default" }];

  const triedUrls = new Set();
  let discoveredJianguoyunFolders = [];
  let lastResponse = null;
  let lastUrl = targetUrl;
  let lastLabel = attempts[0]?.label || "default";

  for (const attempt of attempts) {
    let effectiveBaseUrl = attempt.baseUrl;
    let effectiveTargetUrl = attempt.targetUrl;
    lastUrl = effectiveTargetUrl;
    lastLabel = attempt.label;

    let response;
    try {
      triedUrls.add(effectiveTargetUrl);
      response = await fetch(effectiveTargetUrl, getWebDavRequestOptions("PUT", payload));
    } catch (error) {
      if (error instanceof TypeError) throw new Error(explainFailedToFetch({ method: "PUT", targetUrl: effectiveTargetUrl }));
      throw error;
    }

    if (response.status === 404 || response.status === 409) {
      await ensureWebDavParentDirectoriesExist(effectiveBaseUrl, filePath);
      try {
        triedUrls.add(effectiveTargetUrl);
        response = await fetch(effectiveTargetUrl, getWebDavRequestOptions("PUT", payload));
      } catch (error) {
        if (error instanceof TypeError) throw new Error(explainFailedToFetch({ method: "PUT", targetUrl: effectiveTargetUrl }));
        throw error;
      }
    }

    if ((response.status === 404 || response.status === 409) && isJianguoyunProxyBaseUrl(effectiveBaseUrl) && !String(filePath).includes("/")) {
      const listing = await webDavPropfind(effectiveBaseUrl, 1);
      discoveredJianguoyunFolders = parseWebDavCollectionNames(listing);
      const folderName = pickPreferredJianguoyunFolder(discoveredJianguoyunFolders);
      if (folderName) {
        const folderBase = new URL(`${encodeURIComponent(folderName)}/`, effectiveBaseUrl).toString();
        const folderTarget = new URL(filePath, folderBase).toString();
        effectiveBaseUrl = folderBase;
        effectiveTargetUrl = folderTarget;
        lastUrl = effectiveTargetUrl;
        lastLabel = `${attempt.label}:auto-folder:${folderName}`;
        try {
          triedUrls.add(effectiveTargetUrl);
          response = await fetch(effectiveTargetUrl, getWebDavRequestOptions("PUT", payload));
        } catch (error) {
          if (error instanceof TypeError) throw new Error(explainFailedToFetch({ method: "PUT", targetUrl: effectiveTargetUrl }));
          throw error;
        }
      }
    }

    if (response.ok) {
      if (attempt.label === "jianguoyun:with-username" || attempt.label === "jianguoyun:root" || isJianguoyunProxyBaseUrl(baseUrl)) {
        state.webdav.resolvedBaseUrl = effectiveBaseUrl;
        persistWebDavSettings();
      }
      showToolStatus("已上传到 WebDAV。", "success");
      return;
    }

    lastResponse = response;
  }

  const response = lastResponse;
  if (!response) throw new Error(`上传失败：未知错误 (${lastUrl})`);

  let detail = "";
  try {
    const text = await response.text();
    if (text) {
      console.error("WebDAV PUT failed:", response.status, response.statusText, lastUrl, text);
      const limit = 4000;
      const clipped = text.length > limit ? `${text.slice(0, limit)}\n...(已截断，共 ${text.length} 字)` : text;
      detail = `：${clipped}`;
    }
  } catch {
    // ignore
  }

  if ((response.status === 404 || response.status === 409) && isJianguoyunProxyBaseUrl(baseUrl)) {
    detail += "\n提示：坚果云通常不支持写入 /dav/ 根目录，请把文件放在一个可写的文件夹下。";
    if (discoveredJianguoyunFolders.length) {
      detail += `\n已发现同步文件夹：${discoveredJianguoyunFolders.join("、")}`;
    }
  }

  const tried = triedUrls.size ? `\n已尝试：${[...triedUrls].join(" , ")}` : "";
  throw new Error(`上传失败：${response.status} (${lastUrl})${detail}${tried}\n(最后一次尝试：${lastLabel})`);
}

async function downloadSettingsFromWebDav() {
  const { targetUrl, baseUrl, filePath } = buildWebDavTarget();

  const attempts = isJianguoyunProxyBaseUrl(baseUrl)
    ? buildJianguoyunCandidateTargets({ baseUrl, filePath })
    : [{ baseUrl, targetUrl, label: "default" }];

  let lastResponse = null;
  let lastUrl = targetUrl;
  let lastLabel = attempts[0]?.label || "default";

  for (const attempt of attempts) {
    lastUrl = attempt.targetUrl;
    lastLabel = attempt.label;
    let response;
    try {
      response = await fetch(attempt.targetUrl, getWebDavRequestOptions("GET"));
    } catch (error) {
      if (error instanceof TypeError) throw new Error(explainFailedToFetch({ method: "GET", targetUrl: attempt.targetUrl }));
      throw error;
    }
    if (response.ok) {
      if (attempt.label === "jianguoyun:with-username" || attempt.label === "jianguoyun:root") {
        state.webdav.resolvedBaseUrl = attempt.baseUrl;
        persistWebDavSettings();
      }
      applyImportedSettings(await response.json());
      showToolStatus("已从 WebDAV 拉取设置。", "success");
      return;
    }

    if ((response.status === 404 || response.status === 409) && isJianguoyunProxyBaseUrl(attempt.baseUrl) && !String(filePath).includes("/")) {
      const listing = await webDavPropfind(attempt.baseUrl, 1);
      const folderName = pickPreferredJianguoyunFolder(parseWebDavCollectionNames(listing));
      if (folderName) {
        const folderBase = new URL(`${encodeURIComponent(folderName)}/`, attempt.baseUrl).toString();
        const folderTarget = new URL(filePath, folderBase).toString();
        try {
          response = await fetch(folderTarget, getWebDavRequestOptions("GET"));
          if (response.ok) {
            state.webdav.resolvedBaseUrl = folderBase;
            persistWebDavSettings();
            applyImportedSettings(await response.json());
            showToolStatus("已从 WebDAV 拉取设置。", "success");
            return;
          }
          lastResponse = response;
          lastUrl = folderTarget;
          lastLabel = `${attempt.label}:auto-folder:${folderName}`;
        } catch (error) {
          if (error instanceof TypeError) throw new Error(explainFailedToFetch({ method: "GET", targetUrl: folderTarget }));
          throw error;
        }
      }
    }
    lastResponse = response;
  }

  const response = lastResponse;
  if (!response) throw new Error(`拉取失败：未知错误 (${lastUrl})`);

  let detail = "";
  try {
    const text = await response.text();
    if (text) {
      console.error("WebDAV GET failed:", response.status, response.statusText, lastUrl, text);
      const limit = 4000;
      const clipped = text.length > limit ? `${text.slice(0, limit)}\n...(已截断，共 ${text.length} 字)` : text;
      detail = `：${clipped}`;
    }
  } catch {
    // ignore
  }

  if ((response.status === 404 || response.status === 409) && isJianguoyunProxyBaseUrl(baseUrl)) {
    detail += "\n提示：坚果云通常不支持写入 /dav/ 根目录，请把文件放在一个可写的文件夹下。";
  }

  const tried = attempts.length > 1 ? `\n已尝试：${attempts.map((a) => a.targetUrl).join(" , ")}` : "";
  throw new Error(`拉取失败：${response.status} (${lastUrl})${detail}${tried}\n(最后一次尝试：${lastLabel})`);
}

function validateLayout() {
  if (state.layout.columns < 2) return "每行题数至少为 2。";
  if (state.layout.rows < 5) return "每列题数至少为 5。";
  if (state.layout.perPage < 10) return "每页题数至少为 10。";
  if (state.layout.pageCount < 1) return "页数至少为 1。";
  return "";
}

function getEffectivePerPage() {
  const capacity = getLayoutCapacity();
  return Math.max(1, Math.min(state.layout.perPage, capacity));
}

function getEffectivePageCount(totalQuestions) {
  const perPage = getEffectivePerPage();
  return Math.max(1, Math.ceil(totalQuestions / perPage));
}

function validateGroup(group) {
  const { config } = group;
  for (const [minKey, maxKey] of RANGE_CHECKS) {
    if (minKey in config && maxKey in config && config[minKey] !== "" && config[maxKey] !== "" && +config[minKey] > +config[maxKey]) {
      return `${group.label} 的范围设置不合法。`;
    }
  }
  if ((group.type === "formula" || group.type === "mixedOperation") && config.operators.length === 0) return `${group.label} 至少保留一个运算符。`;
  if (group.type !== "mixedOperation" && "blankDistribution" in config && config.blankDistribution === "ratio" && [+config.blankResultWeight, +config.blankLeftWeight, +config.blankRightWeight].every((value) => value <= 0)) {
    return `${group.label} 的填空比例至少要有一项大于 0。`;
  }
  if (group.type === "mixedOperation") {
    const stepCount = Math.floor(+config.steps || 0);
    if (stepCount < 2 || stepCount > 3) return `${group.label} 的运算次数建议为 2 或 3。`;

    const requiredRanges = [
      ["additionOperandMin", "additionOperandMax", "加数范围"],
      ["subtractionMinuendMin", "subtractionMinuendMax", "被减数范围"],
      ["subtractionSubtrahendMin", "subtractionSubtrahendMax", "减数范围"],
      ["multiplicationOperandMin", "multiplicationOperandMax", "乘数范围"],
      ["divisionDividendMin", "divisionDividendMax", "被除数范围"],
      ["divisionDivisorMin", "divisionDivisorMax", "除数范围"],
      ["divisionResultMin", "divisionResultMax", "除法结果范围"],
    ];
    for (const [minKey, maxKey, label] of requiredRanges) {
      if (!(minKey in config) || !(maxKey in config) || config[minKey] === "" || config[maxKey] === "") return `${group.label} 请填写${label}。`;
      if (!Number.isFinite(+config[minKey]) || !Number.isFinite(+config[maxKey])) return `${group.label} 的${label}需要是数字。`;
    }

    if (+config.divisionDivisorMin <= 0 && +config.divisionDivisorMax >= 0) return `${group.label} 的除数范围不能包含 0。`;
  }
  if (group.type === "formula" && (+config.addSubSpaceLines < 2 || +config.mulDivSpaceLines < 2)) return `${group.label} 的竖式留白行数至少为 2。`;
  if (group.type === "formula" && config.operators.includes("-") && +config.leftMax < +config.rightMin) return `${group.label} 的减法范围无法生成。`;
  if (group.type === "formula" && config.operators.includes("÷") && +config.leftMax < +config.rightMin) return `${group.label} 的除法范围无法生成。`;
  return "";
}

function formatFixedCountSummary(groups, total, fixedTotal) {
  const detail = groups.map((group) => `${group.label} ${Math.max(0, +group.fixedCount || 0)} 题`).join("；");
  return `固定题数合计必须等于每页题数 ${total}。当前明细：${detail}。合计 ${fixedTotal} 题。`;
}

function resolveAllocations() {
  const total = state.distributionMode === "fixed" ? state.layout.perPage : getTotalQuestions();
  const enabledGroups = state.groups.filter((group) => group.enabled);
  if (enabledGroups.length === 0) return { error: "请至少启用一个题型。" };

  const counts = Object.fromEntries(enabledGroups.map((group) => [group.id, 0]));

  if (state.distributionMode === "fixed") {
    const fixedTotal = enabledGroups.reduce((sum, group) => sum + Math.max(0, +group.fixedCount || 0), 0);
    if (fixedTotal !== total) return { error: formatFixedCountSummary(enabledGroups, total, fixedTotal) };
    enabledGroups.forEach((group) => { counts[group.id] = Math.max(0, +group.fixedCount || 0); });
    return { total, counts, fixedTotal, remaining: 0, ratioWeight: 0 };
  }

  const ratioWeight = enabledGroups.reduce((sum, group) => sum + Math.max(1, +group.ratioWeight || 1), 0);
  const remainders = enabledGroups.map((group) => {
    const exact = total * (Math.max(1, +group.ratioWeight || 1) / ratioWeight);
    counts[group.id] = Math.floor(exact);
    return { groupId: group.id, fraction: exact - Math.floor(exact) };
  }).sort((a, b) => b.fraction - a.fraction);

  let assigned = Object.values(counts).reduce((sum, value) => sum + value, 0);
  for (let index = 0; index < total - assigned; index += 1) {
    counts[remainders[index % remainders.length].groupId] += 1;
  }

  return {
    total,
    counts,
    fixedTotal: 0,
    remaining: total,
    ratioWeight,
  };
}

function refreshSummary() {
  const layoutError = validateLayout();
  const allocation = layoutError ? { error: layoutError } : resolveAllocations();
  let error = allocation.error || "";

  if (!error) {
    for (const group of state.groups) {
      if (!group.enabled) continue;
      error = validateGroup(group);
      if (error) break;
    }
  }

  const totalQuestions = getTotalQuestions();
  const capacity = getLayoutCapacity();
  const effectivePerPage = getEffectivePerPage();
  const effectivePageCount = getEffectivePageCount(totalQuestions);

  if (elements.summaryLabel) elements.summaryLabel.textContent = `准备生成 ${effectivePageCount} 页 / ${totalQuestions} 题`;
  if (elements.layoutSummaryLabel) {
    elements.layoutSummaryLabel.textContent = state.layout.perPage > capacity
      ? `版式 ${state.layout.columns} × ${state.layout.rows}（容量 ${capacity}），每页设置 ${state.layout.perPage} 题`
      : `版式 ${state.layout.columns} × ${state.layout.rows}，每页 ${effectivePerPage} 题`;
  }
  elements.allocationStatus.textContent = error ? "配置有冲突" : `${state.distributionMode === "fixed" ? "固定题数模式" : "比例补齐模式"}`;
  elements.allocationDetail.textContent = error ? "请修正后再生成。" : `${state.arrangementMode === "grouped" ? "同类集中" : "随机混排"}，竖式计算始终排最后`;
  elements.fixedCountLabel.textContent = state.distributionMode === "fixed" ? `每页固定合计 ${allocation.fixedTotal ?? 0} / ${state.layout.perPage}` : `可用格数 ${getLayoutCapacity()}`;
  elements.ratioCountLabel.textContent = state.distributionMode === "ratio"
    ? `权重总和 ${allocation.ratioWeight ?? 0}`
    : (effectivePageCount === state.layout.pageCount ? `总页数 ${state.layout.pageCount}` : `预览页数 ${effectivePageCount}（设置 ${state.layout.pageCount}）`);
  elements.errorBanner.hidden = !error;
  elements.errorBanner.textContent = error;
  elements.generateButton.disabled = Boolean(error);
  renderGlobalControls();
  renderAllocationAddButtons();
  renderAllocationConfigurator(allocation.counts || {});
  return error ? null : allocation.counts;
}

function buildQuestionForGroup(group) {
  const raw = QUESTION_BUILDERS[group.type](group.config);
  if (typeof raw === "string") return { kind: "text", text: raw, groupType: group.type };
  if (raw && typeof raw === "object" && raw.kind === "formula") return raw;
  return raw;
}

function buildMixedOperationQuestions(group, count, usedKeys) {
  const enabledOps = Array.isArray(group.config.operators) ? group.config.operators : [];
  const orderedOps = OPS.filter((op) => enabledOps.includes(op));
  const opCycle = orderedOps.length ? orderedOps : enabledOps;
  if (!opCycle.length) return buildUniqueQuestions(count, () => buildQuestionForGroup(group), usedKeys);

  return buildUniqueQuestions(count, (index) => {
    const requiredOp = opCycle[index % opCycle.length];
    const raw = QUESTION_BUILDERS.mixedOperation({ ...group.config, __requiredOp: requiredOp });
    if (typeof raw === "string") return { kind: "text", text: raw, groupType: group.type };
    return raw;
  }, usedKeys);
}

function buildPageQuestions(counts, usedKeys) {
  const regularBundles = [];
  const formulaBundles = [];

  getGroupsSorted().forEach((group) => {
    if (!group.enabled || !counts[group.id]) return;
    const questionCount = counts[group.id];
    const questions = group.type === "mixedOperation"
      ? buildMixedOperationQuestions(group, questionCount, usedKeys)
      : buildUniqueQuestions(questionCount, () => buildQuestionForGroup(group), usedKeys);
    const bundle = {
      group,
      questions,
    };
    if (group.type === "formula") formulaBundles.push(bundle);
    else regularBundles.push(bundle);
  });

  const regularEntries = state.arrangementMode === "grouped"
    ? regularBundles.flatMap((bundle) => bundle.questions)
    : shuffle(regularBundles.flatMap((bundle) => bundle.questions));
  const formulaEntries = formulaBundles.flatMap((bundle) => bundle.questions);

  return [...regularEntries, ...formulaEntries];
}

function buildQuestions(counts) {
  const usedKeys = new Set();
  if (state.distributionMode !== "fixed") return buildPageQuestions(counts, usedKeys);
  return Array.from({ length: state.layout.pageCount }, () => buildPageQuestions(counts, usedKeys)).flat();
}

function renderTextWithBlanks(container, question, options = {}) {
  const safe = escapeHtml(question);
  const withBlanks = safe.replaceAll("____", "<span class=\"mm-blank\" aria-hidden=\"true\"></span>");
  const html = options.wrapEllipsis ? withBlanks.replaceAll("……", "<span class=\"mm-ellipsis\" aria-hidden=\"true\">……</span>") : withBlanks;
  container.innerHTML = `<span class="question-line">${html}</span>`;
}

function renderQuestionContent(container, question) {
  if (typeof question === "string") {
    renderTextWithBlanks(container, question);
    return;
  }
  if (question && typeof question === "object" && question.kind === "text") {
    renderTextWithBlanks(container, question.text, { wrapEllipsis: question.groupType === "remainderDivision" });
    return;
  }
  if (question.kind === "formula") {
    const lines = Array.from({ length: Math.max(2, +question.workspaceLines || 2) }, () => "<span class=\"formula-line\"></span>").join("");
    const prompt = escapeHtml(question.prompt);
    container.innerHTML = `
      <div class="formula-question" aria-label="${question.prompt}">
        <div class="formula-prompt"><span class="formula-prompt-text">${prompt}</span><span class="mm-blank mm-blank-formula" aria-hidden="true"></span></div>
        <div class="formula-workspace" style="--formula-lines:${Math.max(2, +question.workspaceLines || 2)}">
          ${lines}
        </div>
      </div>
    `;
  }
}

let fitQuestionsRaf = 0;

function scheduleFitQuestions() {
  if (fitQuestionsRaf) cancelAnimationFrame(fitQuestionsRaf);
  fitQuestionsRaf = requestAnimationFrame(() => {
    fitQuestionsRaf = 0;
    fitQuestionTextToBox();
  });
}

function fitsInside(container, line) {
  if (!container || !line) return true;
  const widthOk = line.scrollWidth <= container.clientWidth + 1;
  const heightOk = line.scrollHeight <= container.clientHeight + 1;
  return widthOk && heightOk;
}

function fitsWidth(container, target) {
  if (!container || !target) return true;
  return target.scrollWidth <= container.clientWidth + 1;
}

function fitSingleQuestion(container) {
  if (!container) return;
  if (container.closest(".question-item")?.classList.contains("is-formula")) return;
  const line = container.querySelector(".question-line");
  if (!line) return;

  container.style.fontSize = "";
  const baseSize = parseFloat(getComputedStyle(container).fontSize || "0");
  if (!Number.isFinite(baseSize) || baseSize <= 0) return;
  if (fitsInside(container, line)) return;

  const minSize = Math.max(6, baseSize * 0.35);
  let low = minSize;
  let high = baseSize;
  let best = minSize;

  for (let attempt = 0; attempt < 10; attempt += 1) {
    const mid = (low + high) / 2;
    container.style.fontSize = `${mid}px`;
    if (fitsInside(container, line)) {
      best = mid;
      low = mid;
    } else {
      high = mid;
    }
  }

  container.style.fontSize = `${best}px`;
}

function fitFormulaPrompt(prompt) {
  if (!prompt) return;
  const container = prompt;
  prompt.style.fontSize = "";
  const baseSize = parseFloat(getComputedStyle(prompt).fontSize || "0");
  if (!Number.isFinite(baseSize) || baseSize <= 0) return;
  if (fitsWidth(container, prompt)) return;

  const minSize = Math.max(6, baseSize * 0.3);
  let low = minSize;
  let high = baseSize;
  let best = minSize;

  for (let attempt = 0; attempt < 10; attempt += 1) {
    const mid = (low + high) / 2;
    prompt.style.fontSize = `${mid}px`;
    if (fitsWidth(container, prompt)) {
      best = mid;
      low = mid;
    } else {
      high = mid;
    }
  }

  prompt.style.fontSize = `${best}px`;
}

function fitQuestionTextToBox() {
  if (!elements.paperList) return;
  elements.paperList.querySelectorAll(".question-item:not(.is-formula) .question-text").forEach((container) => {
    fitSingleQuestion(container);
  });
  elements.paperList.querySelectorAll(".question-item.is-formula .formula-prompt").forEach((prompt) => {
    fitFormulaPrompt(prompt);
  });
}

function renderPages() {
  const uiState = captureUiState();
  applyLayoutCssVars();
  const counts = refreshSummary();
  elements.paperList.replaceChildren();

  if (!counts) {
    elements.emptyState.hidden = false;
    if (elements.pageBadge) elements.pageBadge.textContent = "未生成";
    persistCurrentSettings();
    restoreUiState(uiState);
    return;
  }

  const questions = buildQuestions(counts);
  elements.emptyState.hidden = questions.length !== 0;

  const fragment = document.createDocumentFragment();
  const pageWidth = Math.max(820, state.layout.columns * 240 + 80);
  const previewMinHeight = Math.round(pageWidth * 297 / 210);
  const effectivePerPage = getEffectivePerPage();
  const effectivePageCount = getEffectivePageCount(questions.length);
  for (let pageIndex = 0; pageIndex < effectivePageCount; pageIndex += 1) {
    const page = elements.pageTemplate.content.firstElementChild.cloneNode(true);
    page.style.width = `${pageWidth}px`;
    page.style.minHeight = state.layout.autoFillSpacing ? `${previewMinHeight}px` : "";
    page.querySelector(".page-title").textContent = (state.layout.paperTitle || "").trim();
    const grid = page.querySelector(".question-grid");
    grid.style.gridTemplateColumns = `repeat(${state.layout.columns}, minmax(0, 1fr))`;

    questions.slice(pageIndex * effectivePerPage, (pageIndex + 1) * effectivePerPage).forEach((question, index) => {
      const item = elements.questionTemplate.content.firstElementChild.cloneNode(true);
      if (typeof question !== "string" && question.kind === "formula") item.classList.add("is-formula");
      if (question && typeof question === "object" && question.kind === "text" && question.groupType === "remainderDivision") item.classList.add("is-remainder");
      renderQuestionContent(item.querySelector(".question-text"), question);
      grid.appendChild(item);
    });

    fragment.appendChild(page);
  }

  elements.paperList.appendChild(fragment);
  if (elements.pageBadge) elements.pageBadge.textContent = `${effectivePageCount} 页已生成`;
  scheduleFitQuestions();
  persistCurrentSettings();
  restoreUiState(uiState);
}

function addGroup(type) {
  state.groups.push(createGroup(type, getNextGroupLabel(type)));
  syncGroupLabels();
  renderPages();
}

function removeGroup(groupId) {
  const group = findGroup(groupId);
  if (!group) return;
  if (!window.confirm(`确认删除“${group.label}”吗？`)) return;
  if (viewState.openSettingsGroupId === groupId) viewState.openSettingsGroupId = null;
  state.groups = state.groups.filter((group) => group.id !== groupId);
  syncGroupLabels();
  renderPages();
}

function toggleGroupSettings(groupId) {
  viewState.openSettingsGroupId = viewState.openSettingsGroupId === groupId ? null : groupId;
  renderPages();
}

function updateGroupValue(target) {
  const group = findGroup(target.dataset.groupId || target.closest(".group-card")?.dataset.groupId);
  if (!group) return;

  if (target.classList.contains("allocation-enabled")) {
    group.enabled = target.checked;
    return;
  }
  if (target.dataset.groupField) {
    if (target.dataset.groupField === "enabled") group.enabled = target.checked;
    if (target.dataset.groupField === "remark") group.remark = target.value;
    if (target.dataset.groupField === "fixedCount") group.fixedCount = Math.max(0, +target.value || 0);
    if (target.dataset.groupField === "ratioWeight") group.ratioWeight = Math.max(1, +target.value || 1);
    return;
  }
  if (target.dataset.op) {
    const next = new Set(group.config.operators);
    if (target.checked) next.add(target.dataset.op);
    else next.delete(target.dataset.op);
    group.config.operators = [...next];
    return;
  }
  if (target.dataset.configField) {
    if (target.type === "checkbox") group.config[target.dataset.configField] = target.checked;
    else if (target.type === "number") group.config[target.dataset.configField] = target.value === "" ? "" : +target.value;
    else group.config[target.dataset.configField] = target.value;
  }
}

function updateLayoutField(target) {
  if (target === elements.paperTitleInput) state.layout.paperTitle = target.value;
  if (target === elements.layoutColumns) state.layout.columns = Math.max(2, +target.value || 2);
  if (target === elements.layoutRows) state.layout.rows = Math.max(5, +target.value || 5);
  if (target === elements.layoutPerPage) state.layout.perPage = Math.max(10, +target.value || 10);
  if (target === elements.layoutPageCount) state.layout.pageCount = Math.max(1, +target.value || 1);
  if (target === elements.layoutFontSize) state.layout.fontSize = Math.min(16, Math.max(6, Number(target.value) || 8.1));
  if (target === elements.layoutRowGap) state.layout.rowGapMm = Math.min(20, Math.max(0, Number(target.value) || 0));
  if (target === elements.layoutAutoFillSpacing) state.layout.autoFillSpacing = Boolean(target.checked);
}

function updateWebDavField(event) {
  state.webdav[event.target.dataset.webdavField] = event.target.value;
  if (event.target.dataset.webdavField === "url" || event.target.dataset.webdavField === "username") {
    delete state.webdav.resolvedBaseUrl;
  }
  persistWebDavSettings();
}

const UPDATE_CHECK_INTERVAL_MS = 45 * 1000;
let latestVersion = null;
let lastUpdateCheckAt = 0;

function buildCacheBustedUrl(version) {
  const url = new URL(window.location.href);
  url.searchParams.set("v", version || "manual");
  url.searchParams.set("ts", String(Date.now()));
  return url.toString();
}

function forceReload(version) {
  window.location.replace(buildCacheBustedUrl(version));
}

async function fetchLatestVersion() {
  const url = new URL("./version.json", window.location.href);
  url.searchParams.set("ts", String(Date.now()));
  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) throw new Error("version fetch failed");
  const data = await response.json();
  if (!data || typeof data.version !== "string") throw new Error("invalid version payload");
  return data.version.trim();
}

async function checkForUpdates({ force = false } = {}) {
  const now = Date.now();
  if (!force && now - lastUpdateCheckAt < UPDATE_CHECK_INTERVAL_MS) return;
  lastUpdateCheckAt = now;
  try {
    const remoteVersion = await fetchLatestVersion();
    if (!remoteVersion) return;
    latestVersion = remoteVersion;
  } catch {
    // ignore update check failures
  }
}

function bindSettingsDismissal() {
  const details = elements.settingsDetails;
  if (!details) return;

  document.addEventListener("click", (event) => {
    if (!details.open) return;
    if (details.contains(event.target)) return;
    details.open = false;
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (!details.open) return;
    details.open = false;
    details.querySelector("summary")?.focus();
  });
}

function bindEvents() {
  [
    elements.paperTitleInput,
    elements.layoutColumns,
    elements.layoutRows,
    elements.layoutPerPage,
    elements.layoutPageCount,
    elements.layoutFontSize,
    elements.layoutRowGap,
    elements.layoutAutoFillSpacing,
  ].filter(Boolean).forEach((input) => {
    input.addEventListener("input", (event) => {
      updateLayoutField(event.target);
      persistCurrentSettings();
    });
  });

  [
    elements.paperTitleInput,
    elements.layoutColumns,
    elements.layoutRows,
    elements.layoutPerPage,
    elements.layoutPageCount,
    elements.layoutFontSize,
    elements.layoutRowGap,
    elements.layoutAutoFillSpacing,
  ].filter(Boolean).forEach((input) => {
    input.addEventListener("change", (event) => {
      updateLayoutField(event.target);
      renderPages();
    });
  });

  elements.distributionModeGroup.addEventListener("change", (event) => {
    if (!event.target.dataset.distributionMode) return;
    state.distributionMode = event.target.dataset.distributionMode;
    renderPages();
  });

  elements.arrangementModeGroup.addEventListener("change", (event) => {
    if (!event.target.dataset.arrangementMode) return;
    state.arrangementMode = event.target.dataset.arrangementMode;
    renderPages();
  });

  elements.allocationAddButtons.addEventListener("click", (event) => {
    const button = event.target.closest("[data-add-type]");
    if (!button) return;
    addGroup(button.dataset.addType);
  });

  elements.allocationConfigurator.addEventListener("click", (event) => {
    const settingsButton = event.target.closest("[data-toggle-settings-id]");
    if (settingsButton) {
      toggleGroupSettings(settingsButton.dataset.toggleSettingsId);
      return;
    }
    const removeButton = event.target.closest("[data-remove-group-id]");
    if (!removeButton) return;
    removeGroup(removeButton.dataset.removeGroupId);
  });

  elements.allocationConfigurator.addEventListener("change", (event) => {
    if (!event.target.dataset.groupId) return;
    updateGroupValue(event.target);
    renderPages();
  });

  elements.allocationConfigurator.addEventListener("input", (event) => {
    if (!event.target.dataset.groupId) return;
    updateGroupValue(event.target);
    persistCurrentSettings();
  });

  elements.generateButton.addEventListener("click", renderPages);
  elements.exportPdfButton.addEventListener("click", async () => {
    if (!document.body.classList.contains("is-print-preview")) setPrintPreviewMode(true);
    await prepareForPrint();
    window.print();
  });

  if (elements.previewZoomOut) {
    elements.previewZoomOut.addEventListener("click", () => {
      setPreviewZoom(getPreviewZoom() - 0.1);
      applyPreviewZoom();
      persistCurrentSettings();
    });
  }

  if (elements.previewZoomIn) {
    elements.previewZoomIn.addEventListener("click", () => {
      setPreviewZoom(getPreviewZoom() + 0.1);
      applyPreviewZoom();
      persistCurrentSettings();
    });
  }

  if (elements.previewZoomReset) {
    elements.previewZoomReset.addEventListener("click", () => {
      setPreviewZoom(1);
      applyPreviewZoom();
      persistCurrentSettings();
    });
  }

  if (elements.previewZoomFit) {
    elements.previewZoomFit.addEventListener("click", fitPreviewToPage);
  }

  if (elements.printPreviewButton) {
    elements.printPreviewButton.addEventListener("click", () => {
      const willEnable = !document.body.classList.contains("is-print-preview");
      setPrintPreviewMode(willEnable);
    });
  }

  window.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (!document.body.classList.contains("is-print-preview")) return;
    setPrintPreviewMode(false);
  });

  window.addEventListener("afterprint", () => {
    if (!document.body.classList.contains("is-print-preview")) return;
    setPrintPreviewMode(false);
  });

  window.addEventListener("beforeprint", () => {
    applyLayoutCssVars();
    fitQuestionTextToBox();
  });

  elements.exportSettingsButton.addEventListener("click", exportSettingsToFile);
  elements.importSettingsButton.addEventListener("click", () => elements.importSettingsInput.click());
  elements.importSettingsInput.addEventListener("change", async (event) => {
    if (!event.target.files?.[0]) return;
    try {
      await importSettingsFromFile(event.target.files[0]);
    } catch (error) {
      showToolStatus(`导入失败：${error.message}`, "error");
    }
    event.target.value = "";
  });

  [elements.webdavUrl, elements.webdavUsername, elements.webdavPassword, elements.webdavFilePath].forEach((input) => {
    input.addEventListener("input", updateWebDavField);
    input.addEventListener("change", updateWebDavField);
  });

  elements.webdavUploadButton.addEventListener("click", async () => {
    try {
      await uploadSettingsToWebDav();
    } catch (error) {
      showToolStatus(error.message, "error");
    }
  });

  elements.webdavDownloadButton.addEventListener("click", async () => {
    try {
      await downloadSettingsFromWebDav();
    } catch (error) {
      showToolStatus(error.message, "error");
    }
  });

  if (elements.forceRefreshButton) {
    elements.forceRefreshButton.addEventListener("click", () => {
      forceReload(latestVersion || (typeof APP_VERSION === "string" ? APP_VERSION : "manual"));
    });
  }

}

if (elements.versionLabel) elements.versionLabel.textContent = `版本 ${APP_VERSION}`;
elements.webdavUrl.value = state.webdav.url;
elements.webdavUsername.value = state.webdav.username;
elements.webdavPassword.value = state.webdav.password;
elements.webdavFilePath.value = state.webdav.filePath;

bindEvents();
bindSettingsDismissal();
initSidebarResizer();
checkForUpdates({ force: true });
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) checkForUpdates();
});
window.addEventListener("focus", () => checkForUpdates());
renderPages();
