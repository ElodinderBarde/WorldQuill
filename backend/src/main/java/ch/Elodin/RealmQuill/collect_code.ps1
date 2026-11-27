Write-Host "======================================"
Write-Host " Code-Sammler (rekursiv)"
Write-Host "======================================"
Write-Host ""

Write-Host "Wo soll das Script ausgeführt werden?"
Write-Host "1) Aktueller Ordner ($PWD)"
Write-Host "2) Anderer Pfad"
$choice = Read-Host "Auswahl (1/2)"

if ($choice -eq "2") {
    $basePath = Read-Host "Pfad eingeben"
    if (-not (Test-Path $basePath)) {
        Write-Host " Pfad existiert nicht."
        exit
    }
    Set-Location $basePath
}

$folders = @()

while ($true) {
    $folder = Read-Host "Wähle einen Ordner (relativ oder absolut)"
    if (-not (Test-Path $folder)) {
        Write-Host " Ordner existiert nicht."
        continue
    }

    $folders += $folder

    $more = Read-Host "Einen weiteren Ordner hinzufügen? (Y/N)"
    if ($more -notmatch "^[Yy]$") { break }
}

if ($folders.Count -eq 0) {
    Write-Host " Keine Ordner gewählt. Abbruch."
    exit
}

$outputFile = "all_code.txt"
Clear-Content $outputFile -ErrorAction SilentlyContinue

$extensions = @("*.h","*.cpp","*.c","*.java","*.js","*.ts")

foreach ($dir in $folders) {
    foreach ($ext in $extensions) {
        Get-ChildItem $dir -Recurse -Filter $ext | ForEach-Object {
            Add-Content $outputFile "===== FILE: $($_.FullName) ====="
            Get-Content $_.FullName | Add-Content $outputFile
            Add-Content $outputFile "`n"
        }
    }
}

Write-Host " Fertig. Output: $outputFile"
