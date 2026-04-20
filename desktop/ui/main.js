const filePathInput = document.getElementById("filePath");
const targetInput = document.getElementById("target");
const pickFileBtn = document.getElementById("pickFileBtn");
const sendBtn = document.getElementById("sendBtn");
const statusBadge = document.getElementById("statusBadge");
const logEl = document.getElementById("log");
const langEnBtn = document.getElementById("langEnBtn");
const langZhBtn = document.getElementById("langZhBtn");
const retryCountInput = document.getElementById("retryCountInput");
const queueAddBtn = document.getElementById("queueAddBtn");
const queueRunBtn = document.getElementById("queueRunBtn");
const queueClearBtn = document.getElementById("queueClearBtn");
const queueList = document.getElementById("queueList");
const queueEmptyHint = document.getElementById("queueEmptyHint");
const recentFilesList = document.getElementById("recentFilesList");
const recentTargetsList = document.getElementById("recentTargetsList");
const clearRecentFilesBtn = document.getElementById("clearRecentFilesBtn");
const clearRecentTargetsBtn = document.getElementById("clearRecentTargetsBtn");
const recentFileOptions = document.getElementById("recentFileOptions");
const recentTargetOptions = document.getElementById("recentTargetOptions");

const invoke = window.__TAURI__?.core?.invoke;
const LANG_STORAGE_KEY = "tssend_lang";
const RECENT_FILES_STORAGE_KEY = "tssend_recent_files";
const RECENT_TARGETS_STORAGE_KEY = "tssend_recent_targets";
const SUPPORTED_LANGS = ["en", "zh"];
const MAX_RECENT_ITEMS = 8;
const RETRY_DELAY_MS = 1200;
const DEFAULT_RETRY_COUNT = 2;
const MAX_RETRY_COUNT = 10;

const messages = {
  en: {
    appTitle: "TS Transfer",
    subtitle: "Reliable file transfer over Tailscale Taildrop",
    filePathLabel: "File path",
    filePathPlaceholder: "Example: E:\\app.apk",
    chooseFileBtn: "Choose File",
    targetLabel: "Target device",
    targetPlaceholder: "Example: 100.x.x.x or tailscale-host",
    startTransferBtn: "Start Transfer",
    transferringBtn: "Transferring...",
    addToQueueBtn: "Add To Queue",
    runQueueBtn: "Run Queue",
    clearQueueBtn: "Clear Queue",
    queueTitle: "Batch queue",
    queueEmpty: "No queued items yet.",
    retryLabel: "Auto retry count",
    recentFilesTitle: "Recent files",
    recentTargetsTitle: "Recent targets",
    clearBtn: "Clear",
    removeBtn: "Remove",
    queuePathLabel: "Path",
    queueMeta: "Target: {target} | Attempts: {attempts}/{maxAttempts} | Status: {status}",
    queueError: "Error: {value}",
    queueStatusPending: "Pending",
    queueStatusRunning: "Running",
    queueStatusRetrying: "Retrying",
    queueStatusSuccess: "Success",
    queueStatusFailed: "Failed",
    noRecentFiles: "No recent files",
    noRecentTargets: "No recent targets",
    statusIdle: "Idle",
    statusRunning: "Running",
    statusCompleted: "Completed",
    statusFailed: "Failed",
    statusUnavailable: "Unavailable",
    statusInvalidInput: "Invalid input",
    statusPickFailed: "Pick failed",
    errFilePathRequired: "Please enter a file path first.",
    errTargetRequired: "Please enter a target IP or hostname.",
    logRuntimeUnavailable: "This page is not running in a Tauri runtime. Use `cargo tauri dev`.",
    logSelectedFile: "Selected file: {value}",
    logPickFailed: "Failed to choose file: {value}",
    logTransferStart: "Starting transfer: {value}",
    logTargetDevice: "Target device: {value}",
    logTransferSucceeded: "Transfer succeeded: {value}",
    logSize: "Size: {value} bytes",
    logElapsed: "Elapsed: {value} ms",
    logAverageSpeed: "Average speed: {value} MB/s",
    logSectionPing: "ping:",
    logSectionMainTransfer: "main transfer:",
    logSectionHashTransfer: "hash transfer:",
    logError: "Error: {value}",
    logAddedToQueue: "Queued: {name} -> {target}",
    logQueueCleared: "Queue cleared.",
    logQueueEmptyStart: "Queue is empty. Add files first.",
    logQueueStart: "Queue started. Items: {count}",
    logQueueCompleted: "Queue finished. Success: {success}, Failed: {failed}",
    logQueueAttempt: "Queue item {name} attempt {attempt}/{maxAttempts}",
    logSingleAttempt: "Transfer attempt {attempt}/{maxAttempts}",
    logRetryWait: "Transfer failed, retrying in {seconds}s: {reason}",
    logQueueItemFailed: "Queue item failed: {name}. Reason: {reason}",
    logQueueItemSuccess: "Queue item succeeded: {name}",
    logQueueAlreadyRunning: "Queue is already running.",
    logRecentFilesCleared: "Recent files cleared.",
    logRecentTargetsCleared: "Recent targets cleared.",
  },
  zh: {
    appTitle: "TS 传输",
    subtitle: "基于 Tailscale Taildrop 的稳定文件传输",
    filePathLabel: "文件路径",
    filePathPlaceholder: "例如: E:\\app.apk",
    chooseFileBtn: "选择文件",
    targetLabel: "目标设备",
    targetPlaceholder: "例如: 100.x.x.x 或 tailscale 主机名",
    startTransferBtn: "开始传输",
    transferringBtn: "传输中...",
    addToQueueBtn: "加入队列",
    runQueueBtn: "执行队列",
    clearQueueBtn: "清空队列",
    queueTitle: "批量队列",
    queueEmpty: "队列中还没有任务。",
    retryLabel: "失败自动重试次数",
    recentFilesTitle: "最近文件",
    recentTargetsTitle: "最近目标",
    clearBtn: "清空",
    removeBtn: "移除",
    queuePathLabel: "路径",
    queueMeta: "目标: {target} | 尝试: {attempts}/{maxAttempts} | 状态: {status}",
    queueError: "错误: {value}",
    queueStatusPending: "待处理",
    queueStatusRunning: "执行中",
    queueStatusRetrying: "重试中",
    queueStatusSuccess: "成功",
    queueStatusFailed: "失败",
    noRecentFiles: "暂无最近文件",
    noRecentTargets: "暂无最近目标",
    statusIdle: "空闲",
    statusRunning: "进行中",
    statusCompleted: "已完成",
    statusFailed: "失败",
    statusUnavailable: "不可用",
    statusInvalidInput: "输入有误",
    statusPickFailed: "选择失败",
    errFilePathRequired: "请先填写文件路径。",
    errTargetRequired: "请填写目标 IP 或主机名。",
    logRuntimeUnavailable: "当前页面未运行在 Tauri 环境。请使用 `cargo tauri dev` 启动。",
    logSelectedFile: "已选择文件: {value}",
    logPickFailed: "选择文件失败: {value}",
    logTransferStart: "开始上传: {value}",
    logTargetDevice: "目标设备: {value}",
    logTransferSucceeded: "传输成功: {value}",
    logSize: "大小: {value} 字节",
    logElapsed: "耗时: {value} 毫秒",
    logAverageSpeed: "平均速度: {value} MB/s",
    logSectionPing: "连通性结果:",
    logSectionMainTransfer: "主文件传输:",
    logSectionHashTransfer: "哈希侧车传输:",
    logError: "错误: {value}",
    logAddedToQueue: "已加入队列: {name} -> {target}",
    logQueueCleared: "队列已清空。",
    logQueueEmptyStart: "队列为空，请先加入文件。",
    logQueueStart: "队列开始执行，任务数: {count}",
    logQueueCompleted: "队列完成。成功: {success}，失败: {failed}",
    logQueueAttempt: "队列任务 {name} 第 {attempt}/{maxAttempts} 次尝试",
    logSingleAttempt: "传输第 {attempt}/{maxAttempts} 次尝试",
    logRetryWait: "传输失败，{seconds} 秒后重试: {reason}",
    logQueueItemFailed: "队列任务失败: {name}。原因: {reason}",
    logQueueItemSuccess: "队列任务成功: {name}",
    logQueueAlreadyRunning: "队列正在执行中。",
    logRecentFilesCleared: "最近文件已清空。",
    logRecentTargetsCleared: "最近目标已清空。",
  },
};

let currentLang = "en";
let isLoading = false;
let currentStatusKey = "statusIdle";
let queueRunning = false;
let queueSequence = 1;
let queueItems = [];
let recentFiles = loadRecentList(RECENT_FILES_STORAGE_KEY);
let recentTargets = loadRecentList(RECENT_TARGETS_STORAGE_KEY);

function appendLog(line) {
  const now = new Date().toLocaleTimeString();
  logEl.textContent += `[${now}] ${line}\n`;
  logEl.scrollTop = logEl.scrollHeight;
}

function template(text, vars = {}) {
  return text.replace(/\{(\w+)\}/g, (_, key) => {
    return Object.prototype.hasOwnProperty.call(vars, key) ? String(vars[key]) : `{${key}}`;
  });
}

function t(key, vars = {}) {
  const langTable = messages[currentLang] ?? messages.en;
  const fallback = messages.en[key] ?? key;
  const raw = langTable[key] ?? fallback;
  return template(raw, vars);
}

function toErrorMessage(error) {
  if (error instanceof Error) {
    return error.message;
  }
  return String(error);
}

function sleep(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function getRetryCount() {
  const parsed = Number.parseInt(retryCountInput.value, 10);
  if (Number.isNaN(parsed)) {
    retryCountInput.value = String(DEFAULT_RETRY_COUNT);
    return DEFAULT_RETRY_COUNT;
  }
  const normalized = Math.max(0, Math.min(MAX_RETRY_COUNT, parsed));
  if (normalized !== parsed) {
    retryCountInput.value = String(normalized);
  }
  return normalized;
}

function setStatus(type, textKey) {
  currentStatusKey = textKey;
  statusBadge.className = `status ${type}`;
  statusBadge.textContent = t(textKey);
}

function refreshActionStates() {
  const busy = isLoading || queueRunning;
  pickFileBtn.disabled = busy;
  sendBtn.disabled = busy;
  queueAddBtn.disabled = busy;
  queueRunBtn.disabled = busy || queueItems.length === 0;
  queueClearBtn.disabled = busy || queueItems.length === 0;
  clearRecentFilesBtn.disabled = busy;
  clearRecentTargetsBtn.disabled = busy;
  retryCountInput.disabled = busy;
}

function setLoading(loading) {
  isLoading = loading;
  sendBtn.textContent = loading ? t("transferringBtn") : t("startTransferBtn");
  refreshActionStates();
}

function validateInputs() {
  const filePath = filePathInput.value.trim();
  const target = targetInput.value.trim();

  if (!filePath) {
    throw new Error(t("errFilePathRequired"));
  }
  if (!target) {
    throw new Error(t("errTargetRequired"));
  }

  return { filePath, target };
}

function getBaseName(pathValue) {
  const parts = pathValue.split(/[\\/]/).filter(Boolean);
  if (parts.length === 0) {
    return pathValue;
  }
  return parts[parts.length - 1];
}

function loadRecentList(key) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed
      .filter((value) => typeof value === "string")
      .map((value) => value.trim())
      .filter((value) => value.length > 0)
      .slice(0, MAX_RECENT_ITEMS);
  } catch {
    return [];
  }
}

function saveRecentList(key, values) {
  localStorage.setItem(key, JSON.stringify(values));
}

function rememberRecent(kind, value) {
  const normalized = value.trim();
  if (!normalized) {
    return;
  }

  if (kind === "file") {
    recentFiles = [normalized, ...recentFiles.filter((item) => item !== normalized)].slice(0, MAX_RECENT_ITEMS);
    saveRecentList(RECENT_FILES_STORAGE_KEY, recentFiles);
  } else {
    recentTargets = [normalized, ...recentTargets.filter((item) => item !== normalized)].slice(0, MAX_RECENT_ITEMS);
    saveRecentList(RECENT_TARGETS_STORAGE_KEY, recentTargets);
  }

  renderRecentLists();
}

function renderChips(container, values, emptyKey, onPick) {
  container.innerHTML = "";

  if (values.length === 0) {
    const empty = document.createElement("span");
    empty.className = "chip empty";
    empty.textContent = t(emptyKey);
    container.appendChild(empty);
    return;
  }

  values.forEach((value) => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "chip";
    chip.title = value;
    chip.textContent = value;
    chip.addEventListener("click", () => onPick(value));
    container.appendChild(chip);
  });
}

function renderDatalist(datalistEl, values) {
  datalistEl.innerHTML = "";
  values.forEach((value) => {
    const option = document.createElement("option");
    option.value = value;
    datalistEl.appendChild(option);
  });
}

function renderRecentLists() {
  renderChips(recentFilesList, recentFiles, "noRecentFiles", (value) => {
    filePathInput.value = value;
  });
  renderChips(recentTargetsList, recentTargets, "noRecentTargets", (value) => {
    targetInput.value = value;
  });
  renderDatalist(recentFileOptions, recentFiles);
  renderDatalist(recentTargetOptions, recentTargets);
}

function queueStatusText(status) {
  if (status === "running") return t("queueStatusRunning");
  if (status === "retrying") return t("queueStatusRetrying");
  if (status === "success") return t("queueStatusSuccess");
  if (status === "failed") return t("queueStatusFailed");
  return t("queueStatusPending");
}

function createQueueItem(filePath, target) {
  return {
    id: queueSequence++,
    filePath,
    target,
    status: "pending",
    attempts: 0,
    maxAttempts: 0,
    error: "",
  };
}

function removeQueueItem(id) {
  if (queueRunning) {
    return;
  }
  queueItems = queueItems.filter((item) => item.id !== id);
  renderQueue();
  refreshActionStates();
}

function renderQueue() {
  queueList.innerHTML = "";
  queueEmptyHint.style.display = queueItems.length === 0 ? "block" : "none";

  queueItems.forEach((item, index) => {
    const card = document.createElement("div");
    card.className = `queue-item ${item.status}`;

    const head = document.createElement("div");
    head.className = "queue-item-head";

    const name = document.createElement("div");
    name.className = "queue-item-name";
    name.textContent = `${index + 1}. ${getBaseName(item.filePath)}`;

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "btn tiny secondary";
    removeBtn.textContent = t("removeBtn");
    removeBtn.disabled = queueRunning;
    removeBtn.addEventListener("click", () => removeQueueItem(item.id));

    head.appendChild(name);
    head.appendChild(removeBtn);

    const meta = document.createElement("div");
    meta.className = "queue-item-meta";
    meta.textContent = t("queueMeta", {
      target: item.target,
      attempts: item.attempts,
      maxAttempts: item.maxAttempts || getRetryCount() + 1,
      status: queueStatusText(item.status),
    });

    const pathLine = document.createElement("div");
    pathLine.className = "queue-item-meta";
    pathLine.textContent = `${t("queuePathLabel")}: ${item.filePath}`;

    card.appendChild(head);
    card.appendChild(meta);
    card.appendChild(pathLine);

    if (item.error) {
      const err = document.createElement("div");
      err.className = "queue-item-error";
      err.textContent = t("queueError", { value: item.error });
      card.appendChild(err);
    }

    queueList.appendChild(card);
  });
}

function logTransferResult(result) {
  appendLog(t("logTransferSucceeded", { value: result.sourceFile }));
  appendLog(`SHA256: ${result.sha256}`);
  appendLog(t("logSize", { value: result.sizeBytes }));
  appendLog(t("logElapsed", { value: result.elapsedMs }));
  appendLog(t("logAverageSpeed", { value: result.averageMbPerSec.toFixed(2) }));

  if (result.pingOutput) {
    appendLog(t("logSectionPing"));
    appendLog(result.pingOutput);
  }
  if (result.transferOutput) {
    appendLog(t("logSectionMainTransfer"));
    appendLog(result.transferOutput);
  }
  if (result.hashTransferOutput) {
    appendLog(t("logSectionHashTransfer"));
    appendLog(result.hashTransferOutput);
  }
}

async function transferWithRetry(task, retryCount, mode) {
  const maxAttempts = retryCount + 1;
  task.maxAttempts = maxAttempts;
  task.error = "";
  renderQueue();

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    task.attempts = attempt;
    task.status = attempt === 1 ? "running" : "retrying";
    renderQueue();

    if (mode === "queue") {
      appendLog(
        t("logQueueAttempt", {
          name: getBaseName(task.filePath),
          attempt,
          maxAttempts,
        }),
      );
    } else {
      appendLog(
        t("logSingleAttempt", {
          attempt,
          maxAttempts,
        }),
      );
    }

    try {
      task.status = "running";
      renderQueue();

      const result = await invoke("send_file", {
        filePath: task.filePath,
        target: task.target,
      });
      task.status = "success";
      task.error = "";
      renderQueue();

      rememberRecent("file", task.filePath);
      rememberRecent("target", task.target);

      return { success: true, result };
    } catch (error) {
      const reason = toErrorMessage(error);
      task.error = reason;

      if (attempt >= maxAttempts) {
        task.status = "failed";
        renderQueue();
        return { success: false, error: reason };
      }

      task.status = "retrying";
      renderQueue();
      appendLog(
        t("logRetryWait", {
          seconds: Math.round(RETRY_DELAY_MS / 1000),
          reason,
        }),
      );
      await sleep(RETRY_DELAY_MS);
    }
  }

  return { success: false, error: "Unknown transfer failure." };
}

async function sendSingleTask() {
  if (!invoke) return;

  let filePath;
  let target;
  try {
    ({ filePath, target } = validateInputs());
  } catch (error) {
    setStatus("error", "statusInvalidInput");
    appendLog(toErrorMessage(error));
    return;
  }

  const retryCount = getRetryCount();
  const task = createQueueItem(filePath, target);

  setLoading(true);
  setStatus("running", "statusRunning");
  appendLog(t("logTransferStart", { value: filePath }));
  appendLog(t("logTargetDevice", { value: target }));

  try {
    const transferResult = await transferWithRetry(task, retryCount, "single");
    if (transferResult.success) {
      setStatus("success", "statusCompleted");
      logTransferResult(transferResult.result);
    } else {
      setStatus("error", "statusFailed");
      appendLog(t("logError", { value: transferResult.error }));
    }
  } finally {
    setLoading(false);
  }
}

function addCurrentToQueue() {
  let filePath;
  let target;
  try {
    ({ filePath, target } = validateInputs());
  } catch (error) {
    setStatus("error", "statusInvalidInput");
    appendLog(toErrorMessage(error));
    return;
  }

  const item = createQueueItem(filePath, target);
  queueItems.push(item);
  rememberRecent("file", filePath);
  rememberRecent("target", target);
  renderQueue();
  refreshActionStates();

  appendLog(
    t("logAddedToQueue", {
      name: getBaseName(filePath),
      target,
    }),
  );
}

function clearQueue() {
  if (queueRunning) {
    appendLog(t("logQueueAlreadyRunning"));
    return;
  }
  queueItems = [];
  renderQueue();
  refreshActionStates();
  appendLog(t("logQueueCleared"));
}

async function runQueue() {
  if (!invoke) return;
  if (queueRunning) {
    appendLog(t("logQueueAlreadyRunning"));
    return;
  }
  if (queueItems.length === 0) {
    appendLog(t("logQueueEmptyStart"));
    return;
  }

  const retryCount = getRetryCount();
  let successCount = 0;
  let failedCount = 0;

  queueRunning = true;
  setStatus("running", "statusRunning");
  refreshActionStates();
  appendLog(t("logQueueStart", { count: queueItems.length }));

  for (const item of queueItems) {
    if (item.status === "success") {
      continue;
    }
    const result = await transferWithRetry(item, retryCount, "queue");
    if (result.success) {
      successCount += 1;
      appendLog(t("logQueueItemSuccess", { name: getBaseName(item.filePath) }));
      logTransferResult(result.result);
    } else {
      failedCount += 1;
      appendLog(
        t("logQueueItemFailed", {
          name: getBaseName(item.filePath),
          reason: result.error,
        }),
      );
    }
  }

  queueRunning = false;
  refreshActionStates();
  renderQueue();

  if (failedCount === 0) {
    setStatus("success", "statusCompleted");
  } else {
    setStatus("error", "statusFailed");
  }
  appendLog(
    t("logQueueCompleted", {
      success: successCount,
      failed: failedCount,
    }),
  );
}

function applyTextLanguage() {
  document.documentElement.lang = currentLang === "zh" ? "zh-CN" : "en";

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (!key) return;
    el.textContent = t(key);
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    const key = el.getAttribute("data-i18n-placeholder");
    if (!key) return;
    el.setAttribute("placeholder", t(key));
  });

  langEnBtn.classList.toggle("active", currentLang === "en");
  langZhBtn.classList.toggle("active", currentLang === "zh");

  statusBadge.textContent = t(currentStatusKey);

  renderRecentLists();
  renderQueue();
  setLoading(isLoading);
  refreshActionStates();
}

function setLanguage(lang) {
  currentLang = SUPPORTED_LANGS.includes(lang) ? lang : "en";
  localStorage.setItem(LANG_STORAGE_KEY, currentLang);
  applyTextLanguage();
}

function getInitialLanguage() {
  const saved = localStorage.getItem(LANG_STORAGE_KEY);
  if (saved && SUPPORTED_LANGS.includes(saved)) {
    return saved;
  }

  const browserLang = (navigator.language || "").toLowerCase();
  if (browserLang.startsWith("zh")) {
    return "zh";
  }
  return "en";
}

langEnBtn.addEventListener("click", () => setLanguage("en"));
langZhBtn.addEventListener("click", () => setLanguage("zh"));

retryCountInput.addEventListener("change", () => {
  getRetryCount();
  renderQueue();
});

pickFileBtn.addEventListener("click", async () => {
  if (!invoke) return;

  try {
    const picked = await invoke("pick_file");
    if (picked) {
      filePathInput.value = picked;
      appendLog(t("logSelectedFile", { value: picked }));
    }
  } catch (error) {
    setStatus("error", "statusPickFailed");
    appendLog(t("logPickFailed", { value: toErrorMessage(error) }));
  }
});

sendBtn.addEventListener("click", () => {
  void sendSingleTask();
});

queueAddBtn.addEventListener("click", addCurrentToQueue);
queueRunBtn.addEventListener("click", () => {
  void runQueue();
});
queueClearBtn.addEventListener("click", clearQueue);

clearRecentFilesBtn.addEventListener("click", () => {
  if (isLoading || queueRunning) {
    return;
  }
  recentFiles = [];
  saveRecentList(RECENT_FILES_STORAGE_KEY, recentFiles);
  renderRecentLists();
  appendLog(t("logRecentFilesCleared"));
});

clearRecentTargetsBtn.addEventListener("click", () => {
  if (isLoading || queueRunning) {
    return;
  }
  recentTargets = [];
  saveRecentList(RECENT_TARGETS_STORAGE_KEY, recentTargets);
  renderRecentLists();
  appendLog(t("logRecentTargetsCleared"));
});

setLanguage(getInitialLanguage());
setStatus("idle", "statusIdle");
renderRecentLists();
renderQueue();
refreshActionStates();

if (!invoke) {
  setStatus("error", "statusUnavailable");
  appendLog(t("logRuntimeUnavailable"));
}
