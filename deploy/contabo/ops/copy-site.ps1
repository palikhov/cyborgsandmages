# Run in the Windows user's private operations directory.
$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
$settings = Get-Content -LiteralPath '.\settings.json' -Raw | ConvertFrom-Json
$base = $settings.backupRoot
$log = Join-Path $PSScriptRoot 'copy.log'
function Write-CnmLog([string]$Text) {
    Add-Content -LiteralPath $log -Encoding UTF8 -Value ("{0:o} {1}" -f (Get-Date),$Text)
}
function Invoke-CnmRestic {
    & "$PSScriptRoot\restic.exe" @args 2>&1 | ForEach-Object { Write-CnmLog "$_" }
    if ($LASTEXITCODE -ne 0) { throw "Restic failed ($LASTEXITCODE)" }
}
try {
    if ((Test-Path $log) -and (Get-Item $log).Length -gt 2MB) {
        Move-Item -LiteralPath $log -Destination "$log.old" -Force
    }
    $disk = Get-CimInstance -ClassName Win32_LogicalDisk -Filter ("DeviceID='{0}'" -f $base.Substring(0,2))
    if (!$disk -or $disk.VolumeSerialNumber -ne $settings.volume) {throw 'Backup disk not connected'}
    if ($disk.FreeSpace -lt 20GB) {throw 'Backup disk has less than 20 GiB free'}
    $env:RESTIC_PASSWORD_FILE = "$PSScriptRoot\recovery.key"
    $env:RESTIC_FROM_PASSWORD_FILE = $env:RESTIC_PASSWORD_FILE
    $env:RESTIC_REPOSITORY = "$base\restic"
    $env:RESTIC_FROM_REPOSITORY = "sftp:$($settings.server):/var/backups/cnm-restic"
    $env:RESTIC_CACHE_DIR = "$base\cache"
    $env:TEMP = "$base\temp"
    $env:TMP = $env:TEMP
    $env:GOMAXPROCS = '3'
    $env:GOMEMLIMIT = '800MiB'
    $key = $settings.identity.Replace('\','/')
    $opt = "sftp.command=C:/Windows/System32/OpenSSH/ssh.exe -T -o BatchMode=yes -o StrictHostKeyChecking=yes -o IdentitiesOnly=yes -o ClearAllForwardings=yes -o ForwardAgent=no -o ConnectTimeout=15 -o ServerAliveInterval=20 -o ServerAliveCountMax=4 -i ""$key"" -s $($settings.server) sftp"
    # The scheduler may stop PowerShell while its transfer is still finishing.
    # Never start a second transfer to the same repository in that case.
    foreach ($p in Get-CimInstance Win32_Process -Filter "Name='restic.exe'") {
        if ($p.ExecutablePath -eq "$PSScriptRoot\restic.exe" -and $p.CommandLine.Contains($settings.server) -and
            $p.CommandLine.Contains('copy --tag cnm-site')) {
            Write-CnmLog "Waiting for previous transfer $($p.ProcessId)"
            Wait-Process -Id $p.ProcessId -Timeout 14400 -ErrorAction SilentlyContinue
            if (Get-Process -Id $p.ProcessId -ErrorAction SilentlyContinue) {throw 'Previous transfer still running'}
        }
    }
    Write-CnmLog 'Copying snapshots'
    Invoke-CnmRestic -o $opt -o 'sftp.connections=2' copy --tag cnm-site
    Invoke-CnmRestic check
    $last = & "$PSScriptRoot\restic.exe" snapshots --tag cnm-site --json --latest 1 | ConvertFrom-Json
    if ($LASTEXITCODE -ne 0 -or !$last) {throw 'No snapshot after copy'}
    $newest = ($last | Sort-Object time -Descending | Select-Object -First 1).time
    if (!$newest -or [DateTimeOffset]$newest -lt [DateTimeOffset]::Now.AddHours(-36)) {throw 'Server backup is stale'}
    Invoke-CnmRestic forget --tag cnm-site --group-by 'host,tags' --keep-last 3 --keep-daily 30 --keep-weekly 12 --keep-monthly 12
    if ((Get-Date).DayOfWeek -eq 'Sunday') {
        Invoke-CnmRestic prune --max-repack-size 4G
    }
    Set-Content -LiteralPath '.\copied.utc' -Value ([DateTimeOffset]::UtcNow.ToUnixTimeSeconds()) -Encoding Ascii
    Write-CnmLog 'Local copy verified'
    exit 0
} catch {
    Write-CnmLog $_.Exception.Message
    exit 1
}
