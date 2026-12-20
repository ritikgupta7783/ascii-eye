# Run from this folder in PowerShell.
$ErrorActionPreference = "Stop"

Write-Host "Downloading the animated ASCII engine from its original MIT-licensed repository..." -ForegroundColor Cyan
Invoke-WebRequest `
  -Uri "https://raw.githubusercontent.com/aiwithaarzoo/animated-ASCII-portrait/main/animated-ascii.js" `
  -OutFile ".\animated-ascii.js"

Write-Host "Checking Node.js (needed only to embed the image permanently)..." -ForegroundColor Cyan
node --version

Write-Host "Embedding your portrait..." -ForegroundColor Cyan
node .\tools\embed-photo.js .\my-photo.jpg

Write-Host ""
Write-Host "Done. Open index.html in Chrome or Edge." -ForegroundColor Green
Write-Host "Press C, then click the left eye, right eye, and chin to calibrate."
