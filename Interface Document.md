# Interface Document

Last Updated: 2026-04-20 10:12 (UTC+8)  
Version: v0.1.0

---

## English

### 1. CLI Interface (`scripts/tssend.ps1`)

#### 1.1 Signature

```powershell
tssend.ps1 -FilePath <string> [-Target <string>] [-RetryCount <int>] [-RetryDelaySeconds <int>] [-SkipHash]
```

#### 1.2 Parameters

1. `FilePath` (required): absolute or relative path to local file.
2. `Target` (optional): Tailscale IP/hostname, default value is environment-specific in your local deployment.
3. `RetryCount` (optional): send retry attempts, default `3`, minimum `1`.
4. `RetryDelaySeconds` (optional): backoff delay between retries, default `2`.
5. `SkipHash` (optional switch): skip SHA-256 creation and sidecar upload.

#### 1.3 Behavioral Contract

1. Verifies sender has `tailscale` command in PATH.
2. Validates source path exists and points to a file.
3. Tries `tailscale ping` before transfer (non-blocking warning on failure).
4. Uploads source file using `tailscale file cp --verbose`.
5. Unless `-SkipHash` is set, uploads `<name>.sha256` sidecar.
6. Returns non-zero exit code when upload ultimately fails.

#### 1.4 Output Contract

1. Timestamped INFO logs for start, progress, and completion.
2. SHA-256 summary when hash upload is enabled.
3. Elapsed time and average throughput in MB/s.

### 2. Alias Installer Interface (`scripts/install-tssend-alias.ps1`)

#### 2.1 Purpose

Installs persistent alias `tssend` into both profile locations:

1. `Documents\WindowsPowerShell\Microsoft.PowerShell_profile.ps1`
2. `Documents\PowerShell\Microsoft.PowerShell_profile.ps1`

#### 2.2 Idempotency

Installer uses marker block replacement:

1. `# >>> tssend alias >>>`
2. `# <<< tssend alias <<<`

Repeated execution updates existing block instead of duplicating it.

#### 2.3 Installed Aliases

1. `tssend` -> invokes `scripts/tssend.ps1`
2. `tssend-gui` -> invokes `scripts/tssend-gui.ps1`

### 3. Tauri Command Interface (`desktop/src-tauri/src/lib.rs`)

#### 3.1 Commands

1. `pick_file() -> Option<String>`
2. `send_file(file_path: String, target: String) -> Result<TransferResult, String>`

#### 3.2 `TransferResult` Payload

1. `sourceFile: string`
2. `target: string`
3. `sizeBytes: number`
4. `sha256: string`
5. `elapsedMs: number`
6. `averageMbPerSec: number`
7. `pingOutput: string`
8. `transferOutput: string`
9. `hashTransferOutput: string`

#### 3.3 Frontend Invocation

Frontend invokes commands through:

```javascript
window.__TAURI__.core.invoke("send_file", { filePath, target });
```

#### 3.4 Frontend Runtime Features (`desktop/ui/main.js`)

1. English/Chinese i18n with auto-detection and manual toggle.
2. Recent file and target history (localStorage-backed).
3. Batch queue execution with sequential processing.
4. Automatic retry on transfer failures (user-configurable retry count).

### 4. Error Model

1. Validation errors: empty target, invalid file path, non-file input.
2. Process launch errors: unable to start `tailscale`.
3. Transfer errors: non-zero status from `tailscale file cp`.
4. Hash file errors: unable to compute or write sidecar.

All error paths are returned as explicit messages and surfaced in CLI/GUI logs.

---

## 中文

### 1. CLI 接口（`scripts/tssend.ps1`）

#### 1.1 签名

```powershell
tssend.ps1 -FilePath <string> [-Target <string>] [-RetryCount <int>] [-RetryDelaySeconds <int>] [-SkipHash]
```

#### 1.2 参数说明

1. `FilePath`（必填）：本地文件路径（绝对或相对）。
2. `Target`（可选）：Tailscale IP/主机名，默认值由本地部署环境决定。
3. `RetryCount`（可选）：重试次数，默认 `3`，最小 `1`。
4. `RetryDelaySeconds`（可选）：重试间隔秒数，默认 `2`。
5. `SkipHash`（可选开关）：跳过 SHA-256 生成与侧车上传。

#### 1.3 行为约定

1. 检查 `tailscale` 命令是否可用。
2. 校验源路径存在且为文件。
3. 传输前尝试 `tailscale ping`（失败仅告警，不中断）。
4. 使用 `tailscale file cp --verbose` 上传主文件。
5. 若未设置 `-SkipHash`，上传 `<文件名>.sha256` 侧车文件。
6. 最终失败时返回非零退出码。

#### 1.4 输出约定

1. 带时间戳的 INFO 日志，覆盖开始、过程、完成。
2. 开启哈希时输出 SHA-256 摘要。
3. 输出总耗时与 MB/s 平均速率。

### 2. Alias 安装接口（`scripts/install-tssend-alias.ps1`）

#### 2.1 作用

将 `tssend` alias 持久安装到两个 profile：

1. `Documents\WindowsPowerShell\Microsoft.PowerShell_profile.ps1`
2. `Documents\PowerShell\Microsoft.PowerShell_profile.ps1`

#### 2.2 幂等性

通过标记块替换实现幂等更新：

1. `# >>> tssend alias >>>`
2. `# <<< tssend alias <<<`

重复执行会覆盖旧块，不会重复追加。

#### 2.3 安装的别名

1. `tssend` -> 调用 `scripts/tssend.ps1`
2. `tssend-gui` -> 调用 `scripts/tssend-gui.ps1`

### 3. Tauri 命令接口（`desktop/src-tauri/src/lib.rs`）

#### 3.1 命令列表

1. `pick_file() -> Option<String>`
2. `send_file(file_path: String, target: String) -> Result<TransferResult, String>`

#### 3.2 `TransferResult` 字段

1. `sourceFile: string`
2. `target: string`
3. `sizeBytes: number`
4. `sha256: string`
5. `elapsedMs: number`
6. `averageMbPerSec: number`
7. `pingOutput: string`
8. `transferOutput: string`
9. `hashTransferOutput: string`

#### 3.3 前端调用方式

前端通过如下方式调用：

```javascript
window.__TAURI__.core.invoke("send_file", { filePath, target });
```

#### 3.4 前端运行时能力（`desktop/ui/main.js`）

1. 支持中英 i18n（自动识别 + 手动切换）。
2. 支持最近文件与最近目标记录（基于 localStorage）。
3. 支持批量队列串行执行。
4. 支持失败自动重试（可配置重试次数）。

### 4. 错误模型

1. 参数校验错误：目标为空、路径无效、非文件输入。
2. 进程启动错误：无法启动 `tailscale`。
3. 传输执行错误：`tailscale file cp` 返回非零。
4. 哈希侧车错误：哈希计算或写入失败。

所有错误均以明确文本返回，并在 CLI/GUI 中展示。
