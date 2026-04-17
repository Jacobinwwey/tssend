const filePathInput = document.getElementById("filePath");
const targetInput = document.getElementById("target");
const pickFileBtn = document.getElementById("pickFileBtn");
const sendBtn = document.getElementById("sendBtn");
const statusBadge = document.getElementById("statusBadge");
const logEl = document.getElementById("log");

const invoke = window.__TAURI__?.core?.invoke;

function appendLog(line) {
  const now = new Date().toLocaleTimeString();
  logEl.textContent += `[${now}] ${line}\n`;
  logEl.scrollTop = logEl.scrollHeight;
}

function setStatus(type, text) {
  statusBadge.className = `status ${type}`;
  statusBadge.textContent = text;
}

function setLoading(isLoading) {
  sendBtn.disabled = isLoading;
  pickFileBtn.disabled = isLoading;
  sendBtn.textContent = isLoading ? "Transferring..." : "Start Transfer";
}

function validateInputs() {
  const filePath = filePathInput.value.trim();
  const target = targetInput.value.trim();

  if (!filePath) {
    throw new Error("Please enter a file path first.");
  }
  if (!target) {
    throw new Error("Please enter a target IP or hostname.");
  }

  return { filePath, target };
}

if (!invoke) {
  setStatus("error", "Unavailable");
  appendLog("This page is not running in a Tauri runtime. Use `cargo tauri dev`.");
}

pickFileBtn.addEventListener("click", async () => {
  if (!invoke) return;

  try {
    const picked = await invoke("pick_file");
    if (picked) {
      filePathInput.value = picked;
      appendLog(`Selected file: ${picked}`);
    }
  } catch (error) {
    setStatus("error", "Pick failed");
    appendLog(`Failed to choose file: ${error}`);
  }
});

sendBtn.addEventListener("click", async () => {
  if (!invoke) return;

  let filePath;
  let target;

  try {
    ({ filePath, target } = validateInputs());
  } catch (error) {
    setStatus("error", "Invalid input");
    appendLog(error.message);
    return;
  }

  setLoading(true);
  setStatus("running", "Running");
  appendLog(`Starting transfer: ${filePath}`);
  appendLog(`Target device: ${target}`);

  try {
    const result = await invoke("send_file", { filePath, target });
    setStatus("success", "Completed");

    appendLog(`Transfer succeeded: ${result.sourceFile}`);
    appendLog(`SHA256: ${result.sha256}`);
    appendLog(`Size: ${result.sizeBytes} bytes`);
    appendLog(`Elapsed: ${result.elapsedMs} ms`);
    appendLog(`Average speed: ${result.averageMbPerSec.toFixed(2)} MB/s`);

    if (result.pingOutput) {
      appendLog("ping:");
      appendLog(result.pingOutput);
    }
    if (result.transferOutput) {
      appendLog("main transfer:");
      appendLog(result.transferOutput);
    }
    if (result.hashTransferOutput) {
      appendLog("hash transfer:");
      appendLog(result.hashTransferOutput);
    }
  } catch (error) {
    setStatus("error", "Failed");
    appendLog(`Error: ${error}`);
  } finally {
    setLoading(false);
  }
});
