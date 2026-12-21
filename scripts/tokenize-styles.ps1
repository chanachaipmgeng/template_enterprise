# Snaps literal font sizes, radii, spacing and a few brand hex colors inside component `styles:` blocks
# to the shared tokens in src/styles/tokens. Usage: pwsh scripts/tokenize-styles.ps1 src/app/shared
param([Parameter(Mandatory = $true)][string]$Root, [switch]$DryRun)

$font = @{ '9' = 'xs'; '10' = 'xs'; '10.5' = 'xs'; '11' = 'xs'; '12' = 'sm'; '12.5' = 'sm'; '13' = 'sm'; '13.5' = 'md'; '14' = 'md'; '15' = 'md'; '16' = 'lg'; '28' = '2xl' }
$radius = @{ '6' = 'xs'; '8' = 'xs'; '10' = 'sm'; '12' = 'md'; '14' = 'md'; '16' = 'lg'; '18' = 'lg'; '22' = 'xl'; '24' = 'xl'; '999' = 'pill'; '9999' = 'pill' }
$space = @{
  '2' = '0-5'; '3' = '1'; '4' = '1'; '5' = '1'; '6' = '1-5'; '7' = '2'; '8' = '2'; '9' = '2'; '10' = '2-5'; '11' = '3'; '12' = '3'
  '13' = '3'; '14' = '3-5'; '16' = '4'; '18' = '5'; '20' = '5'; '24' = '6'; '32' = '7'; '40' = '8'; '48' = '9'; '64' = '10'
}
$hex = @{ '#10b981' = 'var(--good)'; '#f43f5e' = 'var(--bad)'; '#3154cc' = 'var(--brand-2)'; '#f59e0b' = 'var(--copper)' }
$skipFiles = @('appearance-panel.ts')

function Convert-Styles([string]$s) {
  $s = [regex]::Replace($s, 'font-size:\s*(\d+(?:\.\d+)?)px', {
      param($m) $k = $m.Groups[1].Value
      if ($font.ContainsKey($k)) { "font-size: var(--text-$($font[$k]))" } else { $m.Value }
    })
  $s = [regex]::Replace($s, 'border-radius:\s*(\d+)px\s*(?=[;}!])', {
      param($m) $k = $m.Groups[1].Value
      if ($radius.ContainsKey($k)) { "border-radius: var(--radius-$($radius[$k]))" } else { $m.Value }
    })
  $s = [regex]::Replace($s, '(?<prop>(?:gap|row-gap|column-gap|padding(?:-[a-z]+)?|margin(?:-[a-z]+)?)):\s*(?<val>[^;{}]+)', {
      param($m)
      $val = [regex]::Replace($m.Groups['val'].Value, '(?<![\w.#-])(\d+)px\b', {
          param($n) $k = $n.Groups[1].Value
          if ($space.ContainsKey($k)) { "var(--space-$($space[$k]))" } else { $n.Value }
        })
      "$($m.Groups['prop'].Value): $val"
    })
  $s = [regex]::Replace($s, '(?<=(?:\bcolor|border(?:-[a-z]+)?):[^;{}]*?)#(?:fff|ffffff)\b', 'var(--on-primary)')
  foreach ($k in $hex.Keys) { $s = [regex]::Replace($s, "(?i)$k\b", $hex[$k]) }
  $s
}

Get-ChildItem $Root -Recurse -Filter *.ts | Where-Object { $_.Name -notmatch 'spec' -and $skipFiles -notcontains $_.Name } | ForEach-Object {
  $raw = [IO.File]::ReadAllText($_.FullName)
  $text = $raw.Replace("`r`n", "`n")
  $m = [regex]::Match($text, '(?s)(styles: `)(.*?)(`,?\s*\n?\}\))')
  if (-not $m.Success) { return }
  $new = Convert-Styles $m.Groups[2].Value
  if ($new -ne $m.Groups[2].Value) {
    $out = $text.Substring(0, $m.Groups[2].Index) + $new + $text.Substring($m.Groups[2].Index + $m.Groups[2].Length)
    Write-Output "changed $($_.FullName)"
    if (-not $DryRun) { [IO.File]::WriteAllText($_.FullName, $out, (New-Object Text.UTF8Encoding $false)) }
  }
}
