# hubcat server's installer for Windows, in PowerShell:
#   irm https://github.com/nda111/hubcat/releases/latest/download/install.ps1 | iex
# or download it and run `powershell -ExecutionPolicy Bypass -File install.ps1`. It
#   1. installs uv (https://docs.astral.sh/uv/) if it isn't there: uv brings its own Python, nothing else is needed;
#   2. installs hubcat-server, with the apps it bundles, from this release's files;
#   3. starts it at sign-in, with no window: a scheduled task of yours (no administrator needed);
#   4. starts it, and opens http://localhost:8070 to make the first account.
# Run it again to update. `install.ps1 -Uninstall` (or $env:HUBCAT_UNINSTALL = '1' before irm | iex) stops it and removes it;
# the data stays (%LOCALAPPDATA%\hubcat-server).
#
# $env:HUBCAT_SERVICE = 'none': install only, start nothing (run hubcat-server yourself).
# $env:HUBCAT_VERSION: which release (the release fills it in). $env:HUBCAT_REQUIREMENTS: another list of the wheels' addresses
# (a file or a URL; by default the release's requirements.txt, each wheel's exact address on it: never by name from PyPI).
#
# (all of it in a function, run at the end: through irm | iex it runs in the person's own PowerShell, so it never says `exit`,
# which would close their window, and keeps its settings to itself. A failure throws: -File then ends with exit code 1.)

function Install-HubcatServer([bool]$Uninstall) {
  $ErrorActionPreference = 'Stop'
  $Version = if ($env:HUBCAT_VERSION) { $env:HUBCAT_VERSION } else { '@VERSION@' }
  $Requirements = if ($env:HUBCAT_REQUIREMENTS) { $env:HUBCAT_REQUIREMENTS } else { "https://github.com/nda111/hubcat/releases/download/v$Version/requirements.txt" }
  $Service = if ($env:HUBCAT_SERVICE) { $env:HUBCAT_SERVICE } else { 'auto' }
  $Port = 8070
  $Name = 'hubcat-server'
  $Task = 'hubcat server'

  function Say($m) { Write-Host "hubcat: $m" }
  function Find-Uv {
    $c = Get-Command uv -ErrorAction SilentlyContinue
    if ($c) { return $c.Source }
    foreach ($p in @("$env:USERPROFILE\.local\bin\uv.exe", "$env:USERPROFILE\.cargo\bin\uv.exe")) { if (Test-Path $p) { return $p } }
    return $null
  }
  function Stop-Server {
    if (Get-ScheduledTask -TaskName $Task -ErrorAction SilentlyContinue) { Stop-ScheduledTask -TaskName $Task -ErrorAction SilentlyContinue }
    Get-Process -Name $Name -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
  }

  if ($Uninstall) {
    Stop-Server
    if (Get-ScheduledTask -TaskName $Task -ErrorAction SilentlyContinue) { Unregister-ScheduledTask -TaskName $Task -Confirm:$false }
    $uv = Find-Uv
    # (uv says what it did on stderr, which Windows PowerShell 5.1 takes for an error when it's redirected: not stopped by it)
    if ($uv) { $ErrorActionPreference = 'Continue'; & $uv tool uninstall $Name 2>&1 | Out-Null; $ErrorActionPreference = 'Stop' }
    Say "removed. Your data is still in $env:LOCALAPPDATA\$Name : delete that folder to remove it too."
    return
  }
  if ($Version.StartsWith('@')) { throw 'hubcat: no version: download install.ps1 from a hubcat release (https://github.com/nda111/hubcat/releases).' }

  # 1. uv
  $uv = Find-Uv
  if (-not $uv) {
    Say 'installing uv (it brings its own Python)...'
    powershell -NoProfile -ExecutionPolicy Bypass -c "irm https://astral.sh/uv/install.ps1 | iex" | Out-Null
    $uv = Find-Uv
    if (-not $uv) { throw "hubcat: uv didn't install. See https://docs.astral.sh/uv/getting-started/installation/ and run this again." }
  }

  # 2. hubcat-server and the apps, from the release's files (stopped first: Windows won't replace a running program)
  Stop-Server
  Say "installing hubcat server $Version..."
  $list = New-TemporaryFile
  try {
    if ($Requirements -match '^https?://') { Invoke-WebRequest -UseBasicParsing $Requirements -OutFile $list }
    else { Copy-Item $Requirements $list -Force }
    & $uv tool install --force --python 3.12 --with-requirements $list $Name
    if ($LASTEXITCODE -ne 0) { throw 'hubcat: the install failed (above).' }
  } finally { Remove-Item $list -ErrorAction SilentlyContinue }
  $bin = Join-Path (& $uv tool dir --bin) "$Name.exe"
  if (-not (Test-Path $bin)) { throw "hubcat: hubcat-server wasn't installed where uv said ($bin)." }
  if ($Service -eq 'none') { Say "installed: $bin. Start it with: & '$bin'"; return }

  # 3. started at sign-in, with no window (conhost --headless: Windows 10 1809 and later)
  $action = New-ScheduledTaskAction -Execute "$env:WINDIR\System32\conhost.exe" -Argument "--headless `"$bin`""
  $trigger = New-ScheduledTaskTrigger -AtLogOn -User "$env:USERDOMAIN\$env:USERNAME"
  $settings = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -ExecutionTimeLimit ([TimeSpan]::Zero) `
    -RestartCount 3 -RestartInterval (New-TimeSpan -Minutes 1) -MultipleInstances IgnoreNew
  Register-ScheduledTask -TaskName $Task -Action $action -Trigger $trigger -Settings $settings `
    -Description "hubcat server (the CSW Studio apps' accounts and data)" -Force | Out-Null

  # 4. now
  Start-ScheduledTask -TaskName $Task
  $url = "http://localhost:$Port"
  $up = $false
  for ($i = 0; $i -lt 30 -and -not $up; $i++) {
    try { Invoke-WebRequest -UseBasicParsing -TimeoutSec 2 "http://127.0.0.1:$Port/api/core/hello" | Out-Null; $up = $true } catch { Start-Sleep 1 }
  }
  Say "started, and set to start when you sign in (Task Scheduler: '$Task')."
  if (-not $up) { Say "it doesn't answer at $url yet: try again in a moment, or run & '$bin' to see why."; return }
  Say "running at $url : open it on this computer and make the first account (the admin)."
  Say "to look after it (its apps, updates, start and stop): hubcat (or & '$(Join-Path (Split-Path $bin) 'hubcat.exe')')"
  if (-not $env:CI) { Start-Process $url }
}

Install-HubcatServer (($args -contains '-Uninstall') -or $env:HUBCAT_UNINSTALL -eq '1')
