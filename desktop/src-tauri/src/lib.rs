use serde::Serialize;
use sha2::{Digest, Sha256};
use std::fs::{self, File};
use std::io::{BufReader, Read};
use std::path::{Path, PathBuf};
use std::process::Command;
use std::time::Instant;

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
struct TransferResult {
  source_file: String,
  target: String,
  size_bytes: u64,
  sha256: String,
  elapsed_ms: u128,
  average_mb_per_sec: f64,
  ping_output: String,
  transfer_output: String,
  hash_transfer_output: String,
}

fn normalize_target(target: &str) -> Result<String, String> {
  let cleaned = target.trim().trim_end_matches(':');
  if cleaned.is_empty() {
    return Err("Target cannot be empty.".to_string());
  }
  Ok(cleaned.to_string())
}

fn run_tailscale_ping(target: &str) -> String {
  match Command::new("tailscale")
    .arg("ping")
    .arg("--timeout=5s")
    .arg(target)
    .output()
  {
    Ok(output) => {
      let stdout = String::from_utf8_lossy(&output.stdout);
      let stderr = String::from_utf8_lossy(&output.stderr);
      format!("{}{}", stdout, stderr).trim().to_string()
    }
    Err(err) => format!("tailscale ping not available: {err}"),
  }
}

fn run_tailscale_file_cp(source: &Path, target: &str) -> Result<String, String> {
  let target_arg = format!("{target}:");
  let output = Command::new("tailscale")
    .arg("file")
    .arg("cp")
    .arg("--verbose")
    .arg(source.as_os_str())
    .arg(&target_arg)
    .output()
    .map_err(|err| format!("Failed to start tailscale command: {err}"))?;

  let stdout = String::from_utf8_lossy(&output.stdout);
  let stderr = String::from_utf8_lossy(&output.stderr);
  let merged = format!("{}{}", stdout, stderr).trim().to_string();

  if output.status.success() {
    Ok(merged)
  } else {
    Err(format!(
      "tailscale file cp failed (status: {}). Output: {}",
      output.status,
      merged
    ))
  }
}

fn compute_sha256(path: &Path) -> Result<String, String> {
  let file = File::open(path).map_err(|err| format!("Failed to open file for hashing: {err}"))?;
  let mut reader = BufReader::new(file);
  let mut hasher = Sha256::new();
  let mut buffer = [0_u8; 1024 * 1024];

  loop {
    let read_count = reader
      .read(&mut buffer)
      .map_err(|err| format!("Failed while reading file for hash: {err}"))?;
    if read_count == 0 {
      break;
    }
    hasher.update(&buffer[..read_count]);
  }

  Ok(format!("{:x}", hasher.finalize()))
}

fn write_hash_file(original_file: &Path, hash: &str) -> Result<PathBuf, String> {
  let file_name = original_file
    .file_name()
    .ok_or_else(|| "Source file name is missing.".to_string())?
    .to_string_lossy()
    .to_string();

  let hash_file_name = format!("{file_name}.{}.sha256", std::process::id());
  let parent_dir = original_file
    .parent()
    .ok_or_else(|| "Cannot determine source file parent directory.".to_string())?;
  let hash_file_path = parent_dir.join(hash_file_name);
  let content = format!("{hash}  {file_name}");

  fs::write(&hash_file_path, content).map_err(|err| format!("Failed to write hash file: {err}"))?;
  Ok(hash_file_path)
}

#[tauri::command]
fn pick_file() -> Option<String> {
  rfd::FileDialog::new()
    .pick_file()
    .map(|path| path.to_string_lossy().to_string())
}

#[tauri::command]
fn send_file(file_path: String, target: String) -> Result<TransferResult, String> {
  let source_path = PathBuf::from(file_path.trim());
  if !source_path.exists() {
    return Err(format!("File does not exist: {}", source_path.display()));
  }

  let metadata = fs::metadata(&source_path)
    .map_err(|err| format!("Failed to read file metadata for {}: {err}", source_path.display()))?;
  if !metadata.is_file() {
    return Err(format!("Path is not a file: {}", source_path.display()));
  }

  let target = normalize_target(&target)?;
  let ping_output = run_tailscale_ping(&target);

  let started = Instant::now();
  let transfer_output = run_tailscale_file_cp(&source_path, &target)?;
  let sha256 = compute_sha256(&source_path)?;
  let hash_file_path = write_hash_file(&source_path, &sha256)?;
  let hash_transfer_result = run_tailscale_file_cp(&hash_file_path, &target);
  let _ = fs::remove_file(&hash_file_path);
  let hash_transfer_output = hash_transfer_result?;

  let elapsed = started.elapsed();
  let elapsed_ms = elapsed.as_millis();
  let elapsed_secs = elapsed.as_secs_f64().max(0.001_f64);
  let average_mb_per_sec = (metadata.len() as f64 / 1_048_576.0_f64) / elapsed_secs;

  Ok(TransferResult {
    source_file: source_path.to_string_lossy().to_string(),
    target,
    size_bytes: metadata.len(),
    sha256,
    elapsed_ms,
    average_mb_per_sec,
    ping_output,
    transfer_output,
    hash_transfer_output,
  })
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
  tauri::Builder::default()
    .invoke_handler(tauri::generate_handler![pick_file, send_file])
    .setup(|app| {
      if cfg!(debug_assertions) {
        app.handle().plugin(
          tauri_plugin_log::Builder::default()
            .level(log::LevelFilter::Info)
            .build(),
        )?;
      }
      Ok(())
    })
    .run(tauri::generate_context!())
    .expect("error while running tauri application");
}
