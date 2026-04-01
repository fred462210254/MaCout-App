Add-Type -AssemblyName System.Drawing

function Resize-Image {
    param(
        [string]$Path,
        [int]$Width,
        [int]$Height
    )
    $img = [System.Drawing.Image]::FromFile($Path)
    $bmp = new-object System.Drawing.Bitmap($Width, $Height)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    
    # Qualité élevée
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality

    $g.DrawImage($img, 0, 0, $Width, $Height)
    
    $g.Dispose()
    $img.Dispose()
    
    $tempPath = $Path + ".tmp.png"
    $bmp.Save($tempPath, [System.Drawing.Imaging.ImageFormat]::Png)
    $bmp.Dispose()
    
    Move-Item $tempPath $Path -Force
}

Write-Host "Redimensionnement de icon-192.png..."
Resize-Image -Path "public\icons\icon-192.png" -Width 192 -Height 192

Write-Host "Redimensionnement de icon-512.png..."
Resize-Image -Path "public\icons\icon-512.png" -Width 512 -Height 512

Write-Host "Redimensionnement des captures d'écran..."
# Portraits (Narrow)
Resize-Image -Path "public\screenshots\dashboard.png" -Width 1080 -Height 1920
Resize-Image -Path "public\screenshots\clients.png" -Width 1080 -Height 1920
# Paysage (Wide)
Resize-Image -Path "public\screenshots\wide.png" -Width 1920 -Height 1080

Write-Host "Terminé !"
