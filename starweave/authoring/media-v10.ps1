$ErrorActionPreference='Stop'
$art=Join-Path $PSScriptRoot 'art'
Add-Type -AssemblyName System.Drawing
$dst=(Resolve-Path (Join-Path $PSScriptRoot '../media')).Path
function Read-GameArt($prefix) {
    [Drawing.Image]::FromFile((Get-ChildItem $art -Filter "exec-$prefix*.png").FullName)
}
function Export-GameArt($img,$name,$x,$y,$width,$height,$scale=1,$jpeg=$false) {
    $bmp=[Drawing.Bitmap]::new([int]($width*$scale),[int]($height*$scale))
    $g=[Drawing.Graphics]::FromImage($bmp)
    $g.InterpolationMode='HighQualityBicubic'
    $g.PixelOffsetMode='HighQuality'
    $g.DrawImage($img,[Drawing.Rectangle]::new(0,0,$bmp.Width,$bmp.Height),$x,$y,$width,$height,[Drawing.GraphicsUnit]::Pixel)
    $g.Dispose()
    if($jpeg){
      $encoder=[Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object MimeType -eq 'image/jpeg'
      $parameters=[Drawing.Imaging.EncoderParameters]::new(1)
      $parameters.Param[0]=[Drawing.Imaging.EncoderParameter]::new([Drawing.Imaging.Encoder]::Quality,[long]94)
      $bmp.Save("$dst\$name.jpg",$encoder,$parameters)
    }else{
      $bmp.Save("$dst\$name.png",[Drawing.Imaging.ImageFormat]::Png)
    }
    $bmp.Dispose()
}
$backgrounds=@{cover='68bc';phone='abef';sea='0c68';deep='89cf';square='b362'}
foreach($name in $backgrounds.Keys){
    $img=Read-GameArt $backgrounds[$name]
    Export-GameArt $img $name 0 0 $img.Width $img.Height 1 $true
    $img.Dispose()
}
$sheet=Read-GameArt '1b8d'
$items=@(@('ray',3,71,441,315,0.87),@('star',457,60,337,316,0.6),@('thorn',841,38,387,348,0.55),@('pearl',48,466,327,320,0.6),@('map',430,443,386,346,0.65),@('daily',849,447,380,344,0.65),@('album',19,831,382,394,0.65),@('medusa',437,837,359,376,0.65),@('cup',851,834,375,387,0.7))
foreach($item in $items){Export-GameArt $sheet $item[0] $item[1] $item[2] $item[3] $item[4] $item[5]}
$sheet.Dispose()
$album=Read-GameArt 'fc63'
for($i=0;$i -lt 6;$i++){ Export-GameArt $album "card$i" (($i%2)*768+3) ([int][Math]::Floor($i/2)*341+4) 762 333 1 $true }
$album.Dispose()

