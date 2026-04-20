# tssend

Last Updated: 2026-04-20 10:12 (UTC+8)  
Version: v0.1.0

| Language Navigation | Link |
| --- | --- |
| English | [Go to English](#english) |
| 中文 | [跳转到中文](#中文) |

| Document Navigation | Link |
| --- | --- |
| README | [README.md](./README.md) |
| Interface Specification | [Interface Document.md](./Interface%20Document.md) |
| Roadmap / TODO | [TODO.md](./TODO.md) |
| Changelog | [CHANGELOG.md](./CHANGELOG.md) |
| Release Notes v0.1.0 | [docs/releases/v0.1.0.md](./docs/releases/v0.1.0.md) |

---

## English

### What Is `tssend`?

`tssend` is a Windows-first, reliability-focused file transfer toolkit built on top of Tailscale Taildrop.

It includes:

1. A PowerShell CLI sender with retries and integrity sidecar upload.
2. A Tauri desktop app for one-click transfer with logs and transfer summary.
3. Alias installer for daily usage (`tssend <file> [target]`).

### Why This Project Exists

When SSH port `22` is closed or unstable, classic `scp/rsync` pipelines fail.  
`tssend` uses Taildrop (`tailscale file cp`) so transfers can still complete over your existing Tailscale network.

### Features

1. Reachability check with `tailscale ping` before transfer.
2. Automatic retry for transport failures.
3. SHA-256 generation and `.sha256` sidecar upload.
4. Clear timestamped logs and transfer speed summary.
5. GUI and CLI share the same transfer logic and output model.
6. GUI i18n support (English/Chinese) with auto-detection and manual switch.
7. GUI recent history for files and targets.
8. GUI batch queue with automatic retry on failure.

### Repository Layout

```text
tssend/
  scripts/
    tssend.ps1
    install-tssend-alias.ps1
  desktop/
    ui/
    src-tauri/
  Interface Document.md
  TODO.md
  CHANGELOG.md
  README.md
```

### User Quick Start

#### 1. Prerequisites

1. Windows PowerShell (Windows PowerShell 5.1 or PowerShell 7+).
2. Tailscale installed and logged in on sender and receiver.
3. Receiver visible in `tailscale status`.

#### 2. Install the alias

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\install-tssend-alias.ps1
```

Open a new shell, then verify:

```powershell
tssend -?
```

The installer also registers:

```powershell
tssend-gui
```

#### 3. Send a file

Default target:

```powershell
tssend "<file-path>"
```

Custom target:

```powershell
tssend "<file-path>" "<tailscale-target>"
```

With custom retry policy:

```powershell
tssend "<file-path>" "<tailscale-target>" -RetryCount 5 -RetryDelaySeconds 3
```

#### 4. Verify integrity on receiver

```powershell
certutil -hashfile .\your-file.apk SHA256
```

Match this hash with the uploaded `.sha256` file.

### Desktop App Usage

1. Install from release artifacts (`.msi` or `.exe` setup).
2. Open **TS Transfer**.
3. Choose file, enter target IP/hostname, click **Start Transfer**.
4. Check transfer logs and SHA-256 output in the app.
5. Use queue controls for batch transfer and automatic retry.

### Releases

1. Release notes: `docs/releases/v0.1.0.md`
2. Suggested install order:
   - use `TS Transfer_0.1.0_x64-setup.exe` for easiest setup
   - use `.msi` for managed enterprise environments
   - use portable zip when installation is restricted

### Developer Guide

#### Build requirements

1. Rust toolchain (stable).
2. Tauri CLI (`cargo tauri`).
3. Tailscale binary available in PATH.

#### Build and run

```powershell
cd .\desktop\src-tauri
cargo check
cargo tauri dev
```

Build installer:

```powershell
cd .\desktop\src-tauri
cargo tauri build
```

#### Core transfer flow

1. Validate local source file.
2. Normalize target host (`trim + remove trailing ":"`).
3. `tailscale ping`.
4. `tailscale file cp` for main file.
5. Compute SHA-256.
6. Write temp `.sha256` sidecar.
7. `tailscale file cp` for sidecar.
8. Return elapsed time + average throughput summary.

### Troubleshooting

1. `tailscale` command not found:
   add Tailscale install directory to PATH.
2. Transfer hangs or fails:
   run `tailscale status` and `tailscale ping <target>` first.
3. Alias not recognized:
   source your profile or reopen shell.
4. `scp/ssh` fails but `tssend` works:
   expected when remote `22` is blocked.

### Security Notes

1. Transfers depend on Tailscale ACL and device trust.
2. `tssend` does not bypass Tailscale auth or policy.
3. SHA-256 sidecar is integrity metadata, not encryption.

### License

MIT (`LICENSE` included in repository root).

---

## 中文

### `tssend` 是什么

`tssend` 是一个面向 Windows、强调稳定性的文件传输工具集，底层基于 Tailscale Taildrop。

它包含：

1. 一个带重试和校验侧车文件上传的 PowerShell CLI。
2. 一个可一键发送并查看日志的 Tauri 桌面应用。
3. 一个常驻 alias 安装脚本（`tssend <文件> [目标]`）。

### 为什么要做这个项目

当远端 SSH `22` 端口关闭或不稳定时，`scp/rsync` 很容易失败。  
`tssend` 使用 Taildrop（`tailscale file cp`），在已有 Tailscale 网络内依然可以稳定完成传输。

### 核心能力

1. 传输前通过 `tailscale ping` 做可达性探测。
2. 自动重试机制，减少临时网络抖动影响。
3. 自动生成 SHA-256 并上传 `.sha256` 侧车文件。
4. 带时间戳的清晰日志与平均速率统计。
5. GUI 与 CLI 复用同一套传输语义，行为一致。
6. GUI 支持中英 i18n（自动识别 + 手动切换）。
7. GUI 支持最近文件/最近目标记录。
8. GUI 支持批量队列与失败自动重试。

### 仓库结构

```text
tssend/
  scripts/
    tssend.ps1
    install-tssend-alias.ps1
  desktop/
    ui/
    src-tauri/
  Interface Document.md
  TODO.md
  CHANGELOG.md
  README.md
```

### 用户快速开始

#### 1. 前置条件

1. Windows PowerShell（Windows PowerShell 5.1 或 PowerShell 7+）。
2. 发送端和接收端均已安装并登录 Tailscale。
3. 在 `tailscale status` 中可以看到接收设备。

#### 2. 安装 alias

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\install-tssend-alias.ps1
```

重开终端后可验证：

```powershell
tssend -?
```

安装脚本还会注册：

```powershell
tssend-gui
```

#### 3. 发送文件

使用默认目标：

```powershell
tssend "<file-path>"
```

指定目标：

```powershell
tssend "<file-path>" "<tailscale-target>"
```

自定义重试策略：

```powershell
tssend "<file-path>" "<tailscale-target>" -RetryCount 5 -RetryDelaySeconds 3
```

#### 4. 在接收端做完整性验证

```powershell
certutil -hashfile .\your-file.apk SHA256
```

将结果与 `.sha256` 文件中的哈希值比对即可。

### 桌面版使用方式

1. 从 Release 下载并安装（`.msi` 或安装器 `.exe`）。
2. 打开 **TS Transfer**。
3. 选择文件、填写目标 IP/主机名、点击 **Start Transfer**。
4. 在日志区查看发送结果和 SHA-256。
5. 使用队列控制实现批量传输和失败自动重试。

### Releases 说明

1. 发布说明文件：`docs/releases/v0.1.0.md`
2. 推荐使用顺序：
   - 普通用户优先使用 `TS Transfer_0.1.0_x64-setup.exe`
   - 企业集中管理环境可使用 `.msi`
   - 受限环境可使用 portable zip

### 开发者指南

#### 构建依赖

1. Rust stable 工具链。
2. Tauri CLI（`cargo tauri`）。
3. `tailscale` 命令在 PATH 中可用。

#### 运行与构建

```powershell
cd .\desktop\src-tauri
cargo check
cargo tauri dev
```

构建安装包：

```powershell
cd .\desktop\src-tauri
cargo tauri build
```

#### 核心传输流程

1. 校验本地源文件。
2. 规范化目标主机（去空格并去掉末尾冒号）。
3. 执行 `tailscale ping`。
4. 用 `tailscale file cp` 发送主文件。
5. 计算 SHA-256。
6. 生成临时 `.sha256` 侧车文件。
7. 用 `tailscale file cp` 发送侧车文件。
8. 返回耗时和平均速率。

### 常见问题排查

1. 提示找不到 `tailscale`：
   把 Tailscale 安装目录加入 PATH。
2. 发送失败或卡住：
   先手动执行 `tailscale status` 与 `tailscale ping <target>`。
3. alias 不生效：
   重新打开终端或手动 source profile。
4. `scp/ssh` 失败但 `tssend` 可用：
   这是正常现象，通常是远端 `22` 端口被限制。

### 安全说明

1. 传输安全依赖 Tailscale ACL 与设备信任关系。
2. `tssend` 不会绕过 Tailscale 认证和策略。
3. SHA-256 侧车用于完整性校验，不是加密机制。

### 许可证

MIT（仓库根目录已提供 `LICENSE`）。
