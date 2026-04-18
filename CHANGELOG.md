# Changelog

Last Updated: 2026-04-17 21:44 (UTC+8)  
Version: v0.1.0

All notable changes to this project are documented in this file.

---

## English

## [v0.1.0] - 2026-04-17

### Added

1. PowerShell CLI sender (`scripts/tssend.ps1`) with:
   - target reachability probe
   - retry policy
   - SHA-256 sidecar upload
   - elapsed/speed summary
2. Alias installer (`scripts/install-tssend-alias.ps1`) for persistent `tssend`.
3. Tauri desktop app with file picker and transfer logs.
4. Bilingual documentation:
   - `README.md`
   - `Interface Document.md`
   - `TODO.md`
   - `CHANGELOG.md`

### Verified

1. CLI transfer smoke-tested against a private Tailscale target (redacted in public docs).
2. Tauri desktop build produced installer artifacts (`.msi` and `.exe` setup).
3. Release assets include portable zip and `SHA256SUMS.txt`.

---

## 中文

## [v0.1.0] - 2026-04-17

### 新增

1. PowerShell CLI 发送器（`scripts/tssend.ps1`），包含：
   - 目标连通性探测
   - 重试策略
   - SHA-256 侧车上传
   - 耗时与速率统计
2. Alias 安装脚本（`scripts/install-tssend-alias.ps1`），用于持久化 `tssend`。
3. Tauri 桌面应用（文件选择、传输日志、结果回显）。
4. 中英双语文档：
   - `README.md`
   - `Interface Document.md`
   - `TODO.md`
   - `CHANGELOG.md`

### 已验证

1. CLI 已对私有 Tailscale 目标进行实机 smoke 测试并通过（公开文档已脱敏）。
2. Tauri 已成功构建安装产物（`.msi` 与安装器 `.exe`）。
3. Release 产物已包含 portable zip 与 `SHA256SUMS.txt`。
