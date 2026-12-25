param(
    [string]$EnvFile = "",
    [switch]$NoBuild,
    [switch]$Down
)

$ErrorActionPreference = "Stop"

$RepoRoot = Split-Path -Parent $PSScriptRoot
$ComposeFile = Join-Path $RepoRoot "docker\compose.app.yml"

if (-not (Test-Path -LiteralPath $ComposeFile)) {
    throw "Compose file not found: $ComposeFile"
}

$ComposeArgs = @("compose", "-f", $ComposeFile)

if ($EnvFile -ne "") {
    if (-not (Test-Path -LiteralPath $EnvFile)) {
        throw "Env file not found: $EnvFile"
    }
    $ComposeArgs += @("--env-file", $EnvFile)
    Write-Output "Using custom env file: $(Split-Path -Leaf $EnvFile)"
}

if ($Down) {
    $ComposeArgs += @("down")
    Write-Output "Stopping genova-chat-whatsapp Docker stack..."
    & docker @ComposeArgs
    exit $LASTEXITCODE
}

$ComposeArgs += @("up", "-d")
if (-not $NoBuild) {
    $ComposeArgs += @("--build")
}

Write-Output "Starting genova-chat-whatsapp Docker stack..."
& docker @ComposeArgs
if ($LASTEXITCODE -ne 0) {
    exit $LASTEXITCODE
}

$AppPort = if ($env:APP_PORT) { $env:APP_PORT } else { "3002" }
Write-Output "Stack started."
Write-Output "  App:       http://localhost:$AppPort"
Write-Output "  API:       http://localhost:$AppPort/api/health"
Write-Output "  Emulator:  http://localhost:4020"
