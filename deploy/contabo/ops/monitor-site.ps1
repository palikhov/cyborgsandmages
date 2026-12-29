param([switch]$TestNotification)
$ErrorActionPreference='Stop'
Set-Location -LiteralPath $PSScriptRoot
$cfg=Get-Content -Raw -LiteralPath '.\settings.json' | ConvertFrom-Json
$now=[DateTimeOffset]::UtcNow.ToUnixTimeSeconds()
function Send-CnmNotice([string]$msg) {
    try {
        $null=[Windows.UI.Notifications.ToastNotificationManager,Windows.UI.Notifications,ContentType=WindowsRuntime]
        $null=[Windows.UI.Notifications.ToastNotification,Windows.UI.Notifications,ContentType=WindowsRuntime]
        $null=[Windows.Data.Xml.Dom.XmlDocument,Windows.Data.Xml.Dom.XmlDocument,ContentType=WindowsRuntime]
        $xml=New-Object Windows.Data.Xml.Dom.XmlDocument
        $xml.LoadXml('<toast><visual><binding template="ToastGeneric"><text>cyborgsandmages.com</text><text>'+[Security.SecurityElement]::Escape($msg)+'</text></binding></visual></toast>')
        $notifier=[Windows.UI.Notifications.ToastNotificationManager]::CreateToastNotifier($cfg.appId)
        if ($null -ne $notifier.Setting -and $notifier.Setting.ToString() -ne 'Enabled') {throw "Toast disabled"}
        $notifier.Show([Windows.UI.Notifications.ToastNotification]::new($xml))
        return 'toast'
    } catch {
        $null=(New-Object -ComObject WScript.Shell).Popup($msg,30,'cyborgsandmages.com',48)
        return 'popup'
    }
}
if ($TestNotification) {
    Send-CnmNotice 'Проверка уведомлений. Мониторинг сайта включён.'
    exit 0
}
Add-Type -AssemblyName System.Net.Http
$handler=[System.Net.Http.HttpClientHandler]::new()
$handler.AllowAutoRedirect=$false
$http=[System.Net.Http.HttpClient]::new($handler)
$http.Timeout=[TimeSpan]::FromSeconds(12)
$http.DefaultRequestHeaders.UserAgent.ParseAdd('CNM-Desktop/1.0')
function Test-CnmUrl([string]$path) {
    $url='https://cyborgsandmages.com'+$path
    if ($path -eq 'www') {$url='https://www.cyborgsandmages.com/'}
    $response=$http.GetAsync($url).GetAwaiter().GetResult()
    try {
        $status=[int]$response.StatusCode
        if ($path -eq 'www') {
            return ($status -eq 308 -and $response.Headers.Location.AbsoluteUri -eq 'https://cyborgsandmages.com/')
        }
        if ($status -ne 200) {return $false}
        $body=$response.Content.ReadAsStringAsync().GetAwaiter().GetResult()
        if ($path -eq '/') {return ($body.Contains('Киборги и Чародеи') -and $body.Contains('/articles/1/'))}
        return (($body | ConvertFrom-Json).href -like '/posts/*')
    } finally { $response.Dispose() }
}
$issues=@()
foreach($path in @('/','www','/random-article?preview=1')) {
    $ok=$false
    for($i=0;$i -lt 2;$i++) {
        try { $ok=Test-CnmUrl $path } catch { $ok=$false }
        if ($ok) {break}
        if(!$i) {Start-Sleep -Seconds 4}
    }
    if (!$ok) {$issues+="Нет ожидаемого ответа ($path)"}
}
$http.Dispose()
try {
    $ssh="$env:WINDIR\System32\OpenSSH\ssh.exe"
    $health=& $ssh -n -T -o BatchMode=yes -o ConnectTimeout=10 -o IdentitiesOnly=yes -o StrictHostKeyChecking=yes -o ForwardAgent=no -o ClearAllForwardings=yes -o ServerAliveInterval=10 -o ServerAliveCountMax=2 -i $cfg.identity $cfg.server 'cat /var/lib/cnm-backup/health.json' 2>$null
    if ($LASTEXITCODE -ne 0) {throw 'SSH'}
    $status=$health | ConvertFrom-Json
    if ([Math]::Abs($now-[long]$status.checked) -gt 1200) {$issues+='Проверки VPS не обновляются'}
    foreach($item in $status.issues) {if ($item) {$issues+="VPS — $item"}}
} catch { $issues+='Нет доступа к отчёту VPS по SSH' }
$firstCopy=$false
if (Test-Path -LiteralPath '.\copied.utc') {
    if ($now - [long](Get-Content '.\copied.utc' -First 1) -gt 172800) {$issues+='Копия на внешнем диске старше двух суток'}
} elseif ((Test-Path -LiteralPath '.\bootstrap.utc') -and ($now - [long](Get-Content '.\bootstrap.utc' -First 1) -lt 18000)) {
    # Retry the first incomplete transfer once before the regular scheduler retries.
    if ((Get-ScheduledTask -TaskName CNM-Backup).State -eq 'Running') {
        $firstCopy=$true
    } elseif (!(Test-Path -LiteralPath '.\initial-retry.utc')) {
        Start-ScheduledTask -TaskName CNM-Backup
        Set-Content -LiteralPath '.\initial-retry.utc' -Value $now -Encoding Ascii
        $firstCopy=$true
    } else { $issues+='Первая копия на внешнем диске не завершилась' }
} else { $issues+='Копия на внешнем диске ещё не подтверждена' }
$previous=$null
if (Test-Path -LiteralPath '.\health.json') {
    try {$previous=Get-Content '.\health.json' -Raw | ConvertFrom-Json} catch {}
}
$summary=($issues -join '. ')
$lastNotice=[long]$previous.notified
if ($summary -ne [string]$previous.problem -or ($summary -and ($now-$lastNotice) -ge 86400) -or ($previous.firstCopy -and !$firstCopy)) {
    $msg=if ($summary) {$summary} elseif ($previous.firstCopy -and !$firstCopy) {'Полная копия на внешнем диске проверена. Сайт доступен.'} else {'Все проверки снова проходят.'}
    $mode=Send-CnmNotice $msg
    $lastNotice=$now
    Add-Content -LiteralPath '.\alerts.log' -Encoding UTF8 -Value ("{0:o} {1} {2}" -f (Get-Date),$mode,$msg)
}
@{checked=$now;notified=$lastNotice;problem=$summary;firstCopy=$firstCopy} | ConvertTo-Json | Set-Content -LiteralPath '.\health.json' -Encoding UTF8
if ($issues.Count) {exit 1}
