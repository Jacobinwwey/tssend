# TODO

Last Updated: 2026-04-17 21:43 (UTC+8)  
Version: v0.1.0

---

## English

### Near-Term (v0.1.x)

1. Add optional multi-file queue mode for CLI.
2. Add transfer timeout and cancellation support.
3. Improve speed metrics with moving average and ETA.
4. Add post-transfer integrity auto-check helper command.

### Mid-Term (v0.2.x)

1. Add GUI history list (recent targets and files).
2. Add batch mode in desktop UI.
3. Add target discovery UI from `tailscale status`.
4. Add localization toggle (English/Chinese UI strings).

### Long-Term (v0.3+)

1. Add resumable large-file chunk strategy.
2. Add policy profiles (LAN-first, reliability-first, fast-fail).
3. Add cross-platform build support (macOS/Linux desktop packaging).
4. Add enterprise audit export (JSON/CSV transfer report).

### Quality & Engineering

1. Add PowerShell Pester tests for script behavior.
2. Add Rust unit tests for path normalization and hash helpers.
3. Add GitHub Actions for build-and-release pipeline.
4. Add signed release artifacts and checksum manifest.

---

## 中文

### 近期计划（v0.1.x）

1. CLI 增加多文件队列模式（可选）。
2. 增加传输超时和取消机制。
3. 速率统计增强（滑动平均和 ETA）。
4. 增加传输后完整性自动校验辅助命令。

### 中期计划（v0.2.x）

1. GUI 增加历史记录（最近目标和文件）。
2. 桌面端增加批量传输模式。
3. 在 GUI 中展示 `tailscale status` 目标发现。
4. 增加中英 UI 语言切换。

### 长期计划（v0.3+）

1. 增加大文件断点续传/分块策略。
2. 增加传输策略模板（局域网优先、稳定优先、快速失败）。
3. 增加跨平台构建（macOS/Linux 桌面打包）。
4. 增加企业审计导出（JSON/CSV 传输报告）。

### 质量与工程建设

1. 增加 PowerShell Pester 测试覆盖脚本行为。
2. 增加 Rust 单元测试覆盖路径规范化与哈希逻辑。
3. 增加 GitHub Actions 构建与发布流水线。
4. 增加签名发布物与校验清单。

