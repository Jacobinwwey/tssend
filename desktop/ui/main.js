const filePathInput = document.getElementById("filePath");
const targetInput = document.getElementById("target");
const pickFileBtn = document.getElementById("pickFileBtn");
const sendBtn = document.getElementById("sendBtn");
const statusBadge = document.getElementById("statusBadge");
const logEl = document.getElementById("log");
const langEnBtn = document.getElementById("langEnBtn");
const langZhBtn = document.getElementById("langZhBtn");

const invoke = window.__TAURI__?.core?.invoke;
const LANG_STORAGE_KEY = "tssend_lang";
const SUPPORTED_LANGS = ["en", "zh"];

const messages = {
  en: {
    appTitle: "TS Transfer",
    subtitle: "Reliable file transfer over Tailscale Taildrop",
    filePathLabel: "File path",
    filePathPlaceholder: "Example: E:\\app.apk",
    chooseFileBtn: "Choose File",
    targetLabel: "Target device",
    startTransferBtn: "Start Transfer",
    transferringBtn: "Transferring...",
    statusIdle: "Idle",
    statusRunning: "Running",
    statusCompleted: "Completed",
    statusFailed: "Failed",
    statusUnavailable: "Unavailable",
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
    statusInvalidInput: "Invalid input",
    statusPickFailed: "Pick failed",
  },
  zh: {
    appTitle: "TS 传输",
    subtitle: "基于 Tailscale Taildrop 的稳定文件传输",
    filePathLabel: "文件路径",
    filePathPlaceholder: "例如: E:\\app.apk",
    chooseFileBtn: "选择文件",
    targetLabel: "目标设备",
    startTransferBtn: "开始传输",
    transferringBtn: "传输中...",
    statusIdle: "空闲",
    statusRunning: "进行中",
    statusCompleted: "已完成",
    statusFailed: "失败",
    statusUnavailable: "不可用",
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
    statusInvalidInput: "输入有误",
    statusPickFailed: "选择失败",
  },
};

let currentLang = "en";
let isLoading = false;
let currentStatusKey = "statusIdle";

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

function setStatus(type, textKey) {
  currentStatusKey = textKey;
  statusBadge.className = `status ${type}`;
  statusBadge.textContent = t(textKey);
}

function setLoading(loading) {
  isLoading = loading;
  sendBtn.disabled = loading;
  pickFileBtn.disabled = loading;
  sendBtn.textContent = loading ? t("transferringBtn") : t("startTransferBtn");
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

  setLoading(isLoading);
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

sendBtn.addEventListener("click", async () => {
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

  setLoading(true);
  setStatus("running", "statusRunning");
  appendLog(t("logTransferStart", { value: filePath }));
  appendLog(t("logTargetDevice", { value: target }));

  try {
    const result = await invoke("send_file", { filePath, target });
    setStatus("success", "statusCompleted");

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
  } catch (error) {
    setStatus("error", "statusFailed");
    appendLog(t("logError", { value: toErrorMessage(error) }));
  } finally {
    setLoading(false);
  }
});

setLanguage(getInitialLanguage());
setStatus("idle", "statusIdle");

if (!invoke) {
  setStatus("error", "statusUnavailable");
  appendLog(t("logRuntimeUnavailable"));
}
