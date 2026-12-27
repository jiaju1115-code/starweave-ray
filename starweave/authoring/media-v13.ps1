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

$wide=@('cfa4','f008','69ad')
$portrait=@('c1d25','82eba')
for($i=0;$i -lt 6;$i++){
 $j=18+$i
 $img=Read-GameArt $wide[[math]::Floor($i/2)]
 $h=[int]($img.Height/2)
 Export-GameArt $img "bay$j" 0 (($i%2)*$h+4) $img.Width ($h-8) 1 $true
 $img.Dispose()
 $img=Read-GameArt $portrait[[math]::Floor($i/3)]
 Export-GameArt $img "cove$j" (($i%3)*557+5) 0 547 941 1 $true
 $img.Dispose()
}

