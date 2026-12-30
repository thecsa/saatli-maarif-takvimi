$ErrorActionPreference = 'Stop'

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$ProjectDir = Resolve-Path (Join-Path $ScriptDir '..')
$BatPath = Join-Path $ScriptDir 'launch-windows.bat'

$WshShell = New-Object -ComObject WScript.Shell
$Targets = @(
  (Join-Path ([Environment]::GetFolderPath('Desktop')) 'Saatli Maarif Takvimi.lnk'),
  (Join-Path ([Environment]::GetFolderPath('StartMenu')) 'Programs\Saatli Maarif Takvimi.lnk')
)

foreach ($ShortcutPath in $Targets) {
  $Shortcut = $WshShell.CreateShortcut($ShortcutPath)
  $Shortcut.TargetPath = 'cmd.exe'
  $Shortcut.Arguments = "/c `"$BatPath`""
  $Shortcut.WorkingDirectory = "$ProjectDir"
  $Shortcut.WindowStyle = 7
  $Shortcut.Description = 'İzmir için nostaljik, önlü arkalı dijital Saatli Maarif Takvimi'
  $Shortcut.Save()
  Write-Host "Kısayol oluşturuldu: $ShortcutPath"
}
