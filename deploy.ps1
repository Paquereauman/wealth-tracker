# Build + install on the phone.  Usage: .\deploy.ps1   or   .\deploy.ps1 -Demo  (demo copy with sample data)
param([switch]$Demo)
$ErrorActionPreference = "Stop"
$adb = "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe"
$tmp = "$env:USERPROFILE\.gradle\tmp"; New-Item -ItemType Directory -Force $tmp | Out-Null
$env:TMP = $tmp; $env:TEMP = $tmp
$env:JAVA_TOOL_OPTIONS = "-Djava.io.tmpdir=$tmp -Djdk.net.unixdomain.tmpdir=$tmp"
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
$gradle = (Get-ChildItem "$env:USERPROFILE\.gradle\wrapper\dists\gradle-8.7-bin\*\gradle-8.7\bin\gradle.bat" | Select-Object -First 1).FullName
$extra = @(); if ($Demo) { $extra = @("-Pdemo") }
Push-Location $PSScriptRoot; & $gradle assembleDebug -q --no-daemon @extra; $code = $LASTEXITCODE; Pop-Location
if ($code -ne 0) { throw "Build failed" }
$dev = & $adb devices | Select-String "\tdevice$" | ForEach-Object { ($_ -split "\t")[0] } | Select-Object -First 1
if (-not $dev) { throw "No phone connected" }
$pkg = "fr.paquereau.richesse"; if ($Demo) { $pkg += ".demo" }
& $adb -s $dev install -r "$PSScriptRoot\app\build\outputs\apk\debug\app-debug.apk"
& $adb -s $dev shell monkey -p $pkg -c android.intent.category.LAUNCHER 1 | Out-Null
