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
      $parameters.Param[0]=[Drawing.Imaging.EncoderParameter]::new([Drawing.Imaging.Encoder]::Quality,[long]87)
      $bmp.Save("$dst\$name.jpg",$encoder,$parameters)
    }else{
      $bmp.Save("$dst\$name.png",[Drawing.Imaging.ImageFormat]::Png)
    }
    $bmp.Dispose()
}

$worlds=@('13f5','2e22','adf2','39a5','dd3c','83f0')
$wide=@('13f5','adf2','dd3c','2e22','39a5','83f0')
$portrait=@('6862','b6b9','7876','47d7')
for($i=0;$i -lt 12;$i++){
   $img=Read-GameArt $wide[[math]::Floor($i/2)]
   if($img.Width -ne 1182 -or $img.Height -ne 1330) {throw "Wide size $i"}
   Export-GameArt $img "bay$i" 0 (($i%2)*665+3) 1182 659 1 $true
   $img.Dispose()
   $img=Read-GameArt $portrait[[math]::Floor($i/3)]
   if($img.Width -ne 1672 -or $img.Height -ne 941){throw "Mobile size $i"}
   Export-GameArt $img "cove$i" (($i%3)*557+4) 0 550 941 1 $true
   $img.Dispose()
}
$sheet=Read-GameArt '8568'
for($i=0;$i -lt 6;$i++){
  $j=$i+6
  Export-GameArt $sheet "card$j" (($i%2)*768+3) (342*[int][Math]::Floor($i/2)+4) 762 329 1 $true
}
$sheet.Dispose()
$sheet=Read-GameArt '1c85'
$items=@(@('key',80,35,520,545),@('lockedStar',660,32,548,534),@('current',19,624,590,579),@('sleep',625,635,606,561))
foreach($item in $items){Export-GameArt $sheet $item[0] $item[1] $item[2] $item[3] $item[4] 0.39}
$sheet.Dispose()
