Add-Type -AssemblyName System.Drawing

function Create-BrainoraxIcon {
    param (
        [int]$size,
        [string]$outPath
    )
    $bmp = New-Object System.Drawing.Bitmap($size, $size)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    
    # Background rect with dark gradient
    $p1 = New-Object System.Drawing.PointF(0, 0)
    $p2 = New-Object System.Drawing.PointF([float]$size, [float]$size)
    $c1 = [System.Drawing.Color]::FromArgb(255, 11, 15, 25)
    $c2 = [System.Drawing.Color]::FromArgb(255, 30, 27, 75)
    $bgBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush($p1, $p2, $c1, $c2)
    $g.FillRectangle($bgBrush, 0, 0, $size, $size)
    
    # Outer Border
    $penColor = [System.Drawing.Color]::FromArgb(90, 99, 102, 241)
    $borderPen = New-Object System.Drawing.Pen($penColor, [float][Math]::Max(2, $size * 0.015))
    $margin = [float]($size * 0.02)
    $g.DrawRectangle($borderPen, $margin, $margin, [float]($size - $margin * 2), [float]($size - $margin * 2))
    
    # Radial Central Glow
    $path = New-Object System.Drawing.Drawing2D.GraphicsPath
    $path.AddEllipse([float]($size*0.1), [float]($size*0.1), [float]($size*0.8), [float]($size*0.8))
    $glowBrush = New-Object System.Drawing.Drawing2D.PathGradientBrush($path)
    $glowBrush.CenterColor = [System.Drawing.Color]::FromArgb(180, 79, 70, 229)
    $glowBrush.SurroundColors = @([System.Drawing.Color]::FromArgb(0, 6, 182, 212))
    $g.FillEllipse($glowBrush, [float]($size*0.1), [float]($size*0.1), [float]($size*0.8), [float]($size*0.8))
    
    # Inner Brain Synapse Constellation Core
    $cp1 = New-Object System.Drawing.PointF([float]($size*0.25), [float]($size*0.25))
    $cp2 = New-Object System.Drawing.PointF([float]($size*0.75), [float]($size*0.75))
    $coreBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
        $cp1, $cp2,
        [System.Drawing.Color]::FromArgb(220, 56, 189, 248),
        [System.Drawing.Color]::FromArgb(220, 99, 102, 241)
    )
    $g.FillEllipse($coreBrush, [float]($size*0.26), [float]($size*0.26), [float]($size*0.48), [float]($size*0.48))
    
    # Connecting Lines
    $linePen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(240, 255, 255, 255), [float][Math]::Max(2, $size * 0.02))
    $g.DrawLine($linePen, [float]($size*0.35), [float]($size*0.42), [float]($size*0.5), [float]($size*0.32))
    $g.DrawLine($linePen, [float]($size*0.5), [float]($size*0.32), [float]($size*0.65), [float]($size*0.42))
    $g.DrawLine($linePen, [float]($size*0.35), [float]($size*0.42), [float]($size*0.42), [float]($size*0.58))
    $g.DrawLine($linePen, [float]($size*0.42), [float]($size*0.58), [float]($size*0.58), [float]($size*0.58))
    $g.DrawLine($linePen, [float]($size*0.58), [float]($size*0.58), [float]($size*0.65), [float]($size*0.42))
    $g.DrawLine($linePen, [float]($size*0.5), [float]($size*0.32), [float]($size*0.5), [float]($size*0.68))
    $g.DrawLine($linePen, [float]($size*0.42), [float]($size*0.58), [float]($size*0.5), [float]($size*0.68))
    $g.DrawLine($linePen, [float]($size*0.58), [float]($size*0.58), [float]($size*0.5), [float]($size*0.68))
    
    # Glowing Nodes
    $nodeBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 255, 255, 255))
    $nodeRadius = [float][Math]::Max(4, $size * 0.038)
    $pts = @(
        @([float]($size*0.35), [float]($size*0.42)),
        @([float]($size*0.5), [float]($size*0.32)),
        @([float]($size*0.65), [float]($size*0.42)),
        @([float]($size*0.42), [float]($size*0.58)),
        @([float]($size*0.58), [float]($size*0.58)),
        @([float]($size*0.5), [float]($size*0.68))
    )
    foreach ($pt in $pts) {
        $g.FillEllipse($nodeBrush, [float]($pt[0] - $nodeRadius), [float]($pt[1] - $nodeRadius), [float]($nodeRadius*2), [float]($nodeRadius*2))
    }
    
    $g.Dispose()
    $bmp.Save($outPath, [System.Drawing.Imaging.ImageFormat]::Png)
    $bmp.Dispose()
}

Create-BrainoraxIcon -size 192 -outPath "public/icons/icon-192.png"
Create-BrainoraxIcon -size 512 -outPath "public/icons/icon-512.png"
Write-Host "Icons generated successfully!"
