$ErrorActionPreference='Stop'
$root=(Resolve-Path (Join-Path $PSScriptRoot ../..)).Path
$sdk=Join-Path $root .local/star-sdk
$out=Join-Path $root release/starweave
$win=Join-Path $out 'Windows-x64'
$zip=Join-Path $root .local/webview-star.zip
if (!(Test-Path $zip)) {
    New-Item -ItemType Directory -Force -Path (Join-Path $root .local) | Out-Null
    Invoke-WebRequest -UseBasicParsing -Uri 'https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/1.0.3650.58/microsoft.web.webview2.1.0.3650.58.nupkg' -OutFile $zip
}
if ((Get-FileHash $zip).Hash -ne '911A472128C82AC8BAA0C486C23342CC9DD6E7DC50D754E676726642CA065C60') {throw 'Unexpected SDK package.'}
Expand-Archive -LiteralPath $zip -DestinationPath $sdk -Force
New-Item -ItemType Directory -Force -Path $win | Out-Null
foreach($dll in @('Microsoft.Web.WebView2.Core.dll','Microsoft.Web.WebView2.WinForms.dll')){
    Copy-Item -LiteralPath "$sdk/lib/net462/$dll" -Destination $win
}
Copy-Item "$sdk/runtimes/win-x64/native/WebView2Loader.dll" -Destination $win
Copy-Item "$sdk/LICENSE.txt" "$win\WebView2-LICENSE.txt"
Copy-Item "$sdk/NOTICE.txt" "$win\WebView2-NOTICE.txt"
# Generate a Windows icon container from the game's transparent ray sprite.
Add-Type -AssemblyName System.Drawing
$src=[Drawing.Image]::FromFile((Join-Path $root 'starweave/store/icon.png'))
$iconPath=Join-Path $root .local/starweave.ico
$writer=[IO.BinaryWriter]::new([IO.File]::Create($iconPath))
$sizes=@(16,32,48,64,128,256)
$writer.Write([uint16]0)
$writer.Write([uint16]1)
$writer.Write([uint16]$sizes.Length)
$offset=6+16*$sizes.Length
$buffers=@()
foreach($n in $sizes) {
    $bmp=[Drawing.Bitmap]::new($n,$n)
    $g=[Drawing.Graphics]::FromImage($bmp)
    $g.InterpolationMode='HighQualityBicubic'
    $g.DrawImage($src,0,0,$n,$n)
    $stream=[IO.MemoryStream]::new()
    $bmp.Save($stream,[Drawing.Imaging.ImageFormat]::Png)
    $writer.Write([byte]($n%256))
    $writer.Write([byte]($n%256))
    $writer.Write([uint16]0)
    $writer.Write([uint16]1)
    $writer.Write([uint16]32)
    $writer.Write([int]$stream.Length)
    $writer.Write([int]$offset)
    $offset+=$stream.Length
    $buffers+=,$stream.ToArray()
    $stream.Dispose()
    $bmp.Dispose()
    $g.Dispose()
}
foreach($buf in $buffers){$writer.Write([byte[]]$buf)}
$writer.Close()
$src.Dispose()
$title=-join ([char[]]@(0x5c0f,0x9cd0,0x7ec7,0x661f))
$csc=Join-Path $env:WINDIR 'Microsoft.NET/Framework64/v4.0.30319/csc.exe'
& $csc /nologo /target:winexe /platform:x64 /optimize+ /codepage:65001 "/win32icon:$iconPath" "/out:$win\$title.exe" "/resource:$out\$title.html,game.html" "/reference:$win\Microsoft.Web.WebView2.Core.dll" "/reference:$win\Microsoft.Web.WebView2.WinForms.dll" /reference:System.dll /reference:System.Windows.Forms.dll /reference:System.Drawing.dll "$root\starweave\tools\Windows.cs"
if ($LASTEXITCODE -ne 0) {throw 'Desktop build failed.'}
Get-Item "$win\$title.exe" | Select-Object Name,Length
