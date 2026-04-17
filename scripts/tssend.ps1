param(
    [Parameter(Mandatory = $true, Position = 0)]
    [string]$FilePath,

    [Parameter(Position = 1)]
    [string]$Target = "100.90.178.75",

    [Parameter()]
    [int]$RetryCount = 3,

    [Parameter()]
    [int]$RetryDelaySeconds = 2,

    [Parameter()]
    [switch]$SkipHash
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Continue"
if (Get-Variable -Name PSNativeCommandUseErrorActionPreference -ErrorAction SilentlyContinue) {
    $PSNativeCommandUseErrorActionPreference = $false
}

function Write-Info {
    param([string]$Message)
    $timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    Write-Output "[$timestamp] [INFO] $Message"
}

function Write-Err {
    param([string]$Message)
    $timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    Write-Error "[$timestamp] [ERROR] $Message"
}

function Get-Sha256 {
    param([string]$LiteralPath)

    $cmd = Get-Command -Name Get-FileHash -ErrorAction SilentlyContinue
    if ($cmd) {
        return (Get-FileHash -Algorithm SHA256 -LiteralPath $LiteralPath).Hash.ToLowerInvariant()
    }

    $certOut = & certutil -hashfile $LiteralPath SHA256 2>&1
    if ($LASTEXITCODE -ne 0) {
        throw "certutil failed to compute hash: $certOut"
    }

    foreach ($line in $certOut) {
        if ($line -match "^[0-9a-fA-F]{64}$") {
            return $line.ToLowerInvariant()
        }
    }

    throw "Unable to parse SHA256 output from certutil."
}

function Invoke-TaildropSend {
    param(
        [string]$PathToSend,
        [string]$RemoteTarget,
        [int]$MaxRetry,
        [int]$DelaySeconds
    )

    for ($attempt = 1; $attempt -le $MaxRetry; $attempt++) {
        Write-Info "Sending '$PathToSend' to '$RemoteTarget' (attempt $attempt/$MaxRetry)..."
        $output = & tailscale file cp --verbose $PathToSend "${RemoteTarget}:" 2>&1
        if ($LASTEXITCODE -eq 0) {
            if ($output) {
                $output | ForEach-Object { Write-Output $_ }
            }
            return $true
        }

        Write-Warning "tailscale file cp failed (attempt $attempt/$MaxRetry)."
        if ($output) {
            $output | ForEach-Object { Write-Warning $_ }
        }

        if ($attempt -lt $MaxRetry) {
            Start-Sleep -Seconds $DelaySeconds
        }
    }

    return $false
}

try {
    $tailscale = Get-Command -Name tailscale -ErrorAction SilentlyContinue
    if (-not $tailscale) {
        throw "tailscale command not found. Install Tailscale first."
    }

    if ($RetryCount -lt 1) {
        throw "RetryCount must be >= 1."
    }

    $resolvedFile = Resolve-Path -LiteralPath $FilePath
    $file = Get-Item -LiteralPath $resolvedFile
    if (-not $file.PSIsContainer -and $file.Length -ge 0) {
        Write-Info "Source file: $($file.FullName)"
        Write-Info "File size  : $($file.Length) bytes"
    }
    else {
        throw "FilePath must point to a file."
    }

    $pingOut = & tailscale ping --timeout=5s $Target 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Info "Target reachable via Tailscale."
        if ($pingOut) {
            $pingOut | ForEach-Object { Write-Output $_ }
        }
    }
    else {
        Write-Warning "tailscale ping failed; still trying file transfer."
        if ($pingOut) {
            $pingOut | ForEach-Object { Write-Warning $_ }
        }
    }

    $start = Get-Date
    $sentMain = Invoke-TaildropSend -PathToSend $file.FullName -RemoteTarget $Target -MaxRetry $RetryCount -DelaySeconds $RetryDelaySeconds
    if (-not $sentMain) {
        throw "Failed to send main file after $RetryCount attempts."
    }

    $hashValue = ""
    $hashFilePath = ""
    if (-not $SkipHash) {
        $hashValue = Get-Sha256 -LiteralPath $file.FullName
        $hashFilePath = Join-Path -Path $file.DirectoryName -ChildPath ("$($file.Name).$PID.sha256")
        "$hashValue  $($file.Name)" | Set-Content -LiteralPath $hashFilePath -Encoding Ascii

        Write-Info "SHA256      : $hashValue"
        $sentHash = Invoke-TaildropSend -PathToSend $hashFilePath -RemoteTarget $Target -MaxRetry $RetryCount -DelaySeconds $RetryDelaySeconds
        if (-not $sentHash) {
            throw "Main file sent, but hash file upload failed."
        }
        Remove-Item -LiteralPath $hashFilePath -Force -ErrorAction SilentlyContinue
    }

    $elapsed = (Get-Date) - $start
    $seconds = [Math]::Max([double]$elapsed.TotalSeconds, 0.1)
    $mb = $file.Length / 1MB
    $speed = $mb / $seconds

    Write-Info "Transfer completed."
    Write-Info ("Elapsed    : {0:n2}s" -f $seconds)
    Write-Info ("Avg speed  : {0:n2} MB/s" -f $speed)
    if (-not $SkipHash) {
        Write-Info "Hash file  : sent to target as .sha256 sidecar"
    }
}
catch {
    Write-Err $_
    exit 1
}
