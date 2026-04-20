Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$cliScriptPath = Join-Path -Path $scriptDir -ChildPath "tssend.ps1"
$guiScriptPath = Join-Path -Path $scriptDir -ChildPath "tssend-gui.ps1"

if (-not (Test-Path -LiteralPath $cliScriptPath)) {
    throw "Required script missing: $cliScriptPath"
}

if (-not (Test-Path -LiteralPath $guiScriptPath)) {
    throw "Required script missing: $guiScriptPath"
}

$docsDir = [Environment]::GetFolderPath("MyDocuments")
$profilePaths = @(
    (Join-Path -Path $docsDir -ChildPath "WindowsPowerShell\Microsoft.PowerShell_profile.ps1"),
    (Join-Path -Path $docsDir -ChildPath "PowerShell\Microsoft.PowerShell_profile.ps1")
) | Select-Object -Unique

$beginMarker = "# >>> tssend alias >>>"
$endMarker = "# <<< tssend alias <<<"

$block = @"
$beginMarker
function Invoke-TSSend {
    param([Parameter(ValueFromRemainingArguments = `$true)][string[]]`$Args)
    & '$cliScriptPath' @Args
}
Set-Alias -Name tssend -Value Invoke-TSSend -Option AllScope
function Invoke-TSSendGui {
    & '$guiScriptPath'
}
Set-Alias -Name tssend-gui -Value Invoke-TSSendGui -Option AllScope
$endMarker
"@

function Install-Block {
    param([string]$ProfilePath)

    $profileDir = Split-Path -Parent $ProfilePath
    if (-not (Test-Path -LiteralPath $profileDir)) {
        New-Item -Path $profileDir -ItemType Directory -Force | Out-Null
    }

    if (-not (Test-Path -LiteralPath $ProfilePath)) {
        New-Item -Path $ProfilePath -ItemType File -Force | Out-Null
    }

    $existing = ""
    $rawContent = Get-Content -LiteralPath $ProfilePath -Raw -ErrorAction SilentlyContinue
    if ($null -ne $rawContent) {
        $existing = [string]$rawContent
    }

    if ($existing -match [regex]::Escape($beginMarker)) {
        $pattern = [regex]::Escape($beginMarker) + ".*?" + [regex]::Escape($endMarker)
        $updated = [regex]::Replace($existing, $pattern, [System.Text.RegularExpressions.MatchEvaluator]{ param($m) $block }, "Singleline")
    }
    else {
        $prefix = ""
        if (($existing.Length -gt 0) -and (-not $existing.EndsWith("`r`n"))) {
            $prefix = "`r`n"
        }
        $updated = $existing + $prefix + $block + "`r`n"
    }

    Set-Content -LiteralPath $ProfilePath -Value $updated -Encoding UTF8
    Write-Output "[OK] Alias installed to $ProfilePath"
}

foreach ($path in $profilePaths) {
    Install-Block -ProfilePath $path
}

Write-Output "[OK] Open a new shell, or source profile manually:"
$profilePaths | ForEach-Object { Write-Output "     . `"$($_)`"" }
