Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

function Start-From-CandidateList {
    param([string[]]$Paths)

    foreach ($path in $Paths) {
        if ((Test-Path -LiteralPath $path) -and ((Get-Item -LiteralPath $path).PSIsContainer -eq $false)) {
            Start-Process -FilePath $path | Out-Null
            Write-Output "[OK] GUI started: $path"
            return $true
        }
    }

    return $false
}

try {
    $scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
    $repoRoot = Split-Path -Parent $scriptDir

    $localCandidates = @(
        (Join-Path -Path $repoRoot -ChildPath "desktop\src-tauri\target\release\app.exe"),
        (Join-Path -Path $repoRoot -ChildPath "desktop\src-tauri\target\debug\app.exe"),
        (Join-Path -Path $env:LOCALAPPDATA -ChildPath "Programs\TS Transfer\TS Transfer.exe"),
        (Join-Path -Path $env:ProgramFiles -ChildPath "TS Transfer\TS Transfer.exe")
    )

    $started = Start-From-CandidateList -Paths $localCandidates
    if ($started) {
        exit 0
    }

    $cargoCmd = Get-Command -Name cargo -ErrorAction SilentlyContinue
    if (-not $cargoCmd) {
        throw "Could not find built GUI executable and cargo is unavailable. Build desktop app first: cd .\desktop\src-tauri; cargo tauri build"
    }

    $tauriDir = Join-Path -Path $repoRoot -ChildPath "desktop\src-tauri"
    if (-not (Test-Path -LiteralPath $tauriDir)) {
        throw "Tauri source directory not found: $tauriDir"
    }

    $escapedTauriDir = $tauriDir.Replace("'", "''")
    $command = "Set-Location -LiteralPath '$escapedTauriDir'; cargo tauri dev"
    Start-Process -FilePath "powershell.exe" -ArgumentList "-NoExit", "-Command", $command | Out-Null
    Write-Output "[OK] GUI dev session started from source."
}
catch {
    Write-Error "[ERROR] Failed to start tssend GUI: $_"
    exit 1
}
