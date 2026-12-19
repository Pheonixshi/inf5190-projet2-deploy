$ErrorActionPreference = 'Stop'
$pgBin = 'C:\Program Files\PostgreSQL\17\bin'
$pgCtl = Join-Path $pgBin 'pg_ctl.exe'
$initDb = Join-Path $pgBin 'initdb.exe'
$createDb = Join-Path $pgBin 'createdb.exe'
$psql = Join-Path $pgBin 'psql.exe'
$dataDirectory = Join-Path $PSScriptRoot '.postgres-data'
$logFile = Join-Path $PSScriptRoot '.postgres.log'
$envPath = Join-Path $PSScriptRoot '.env'

if (!(Test-Path -LiteralPath $pgCtl) -or !(Test-Path -LiteralPath $initDb)) {
  throw 'PostgreSQL 17 est introuvable. Installez PostgreSQL 17 ou ajustez le chemin dans ce script.'
}
if (!(Test-Path -LiteralPath $dataDirectory)) {
  & $initDb -D $dataDirectory -U postgres --auth-local=trust --auth-host=trust --no-locale -E UTF8
  if ($LASTEXITCODE -ne 0) { throw 'Impossible d’initialiser la base PostgreSQL locale.' }
}

$tcpClient = New-Object Net.Sockets.TcpClient
$serverRunning = $false
try {
  $tcpClient.Connect('127.0.0.1', 5433)
  $serverRunning = $true
} catch {
  $serverRunning = $false
} finally {
  $tcpClient.Dispose()
}

if (!$serverRunning) {
  & $pgCtl -D $dataDirectory -l $logFile -o '-h 127.0.0.1 -p 5433' start
  if ($LASTEXITCODE -ne 0) { throw 'Impossible de démarrer PostgreSQL local.' }
} else {
  Write-Output 'PostgreSQL local est déjà démarré sur 127.0.0.1:5433.'
}

$adminRole = 'postgres'

$roleExists = & $psql -h 127.0.0.1 -p 5433 -U $adminRole -d postgres -w -tAc "SELECT 1 FROM pg_roles WHERE rolname = 'pizzeria_app'"
if ($LASTEXITCODE -ne 0) { throw 'Impossible de vérifier le rôle applicatif.' }
if (!$roleExists) {
  & $psql -h 127.0.0.1 -p 5433 -U $adminRole -d postgres -w -v ON_ERROR_STOP=1 -c 'CREATE ROLE pizzeria_app LOGIN'
  if ($LASTEXITCODE -ne 0) { throw 'Impossible de créer le rôle applicatif.' }
}

$databaseExists = & $psql -h 127.0.0.1 -p 5433 -U $adminRole -d postgres -w -tAc "SELECT 1 FROM pg_database WHERE datname = 'pizzeria_db'"
if ($LASTEXITCODE -ne 0) { throw 'Impossible de vérifier la base pizzeria_db.' }
if (!$databaseExists) {
  & $createDb -h 127.0.0.1 -p 5433 -U $adminRole -O pizzeria_app pizzeria_db
  if ($LASTEXITCODE -ne 0) { throw 'Impossible de créer pizzeria_db.' }
} else {
  & $psql -h 127.0.0.1 -p 5433 -U $adminRole -d postgres -w -v ON_ERROR_STOP=1 -c 'ALTER DATABASE pizzeria_db OWNER TO pizzeria_app'
  if ($LASTEXITCODE -ne 0) { throw 'Impossible de configurer le propriétaire de pizzeria_db.' }
}

if (!(Test-Path -LiteralPath $envPath)) {
  [IO.File]::WriteAllText($envPath, "DATABASE_URL=postgresql://pizzeria_app@127.0.0.1:5433/pizzeria_db`r`nPORT=3000`r`n", [Text.UTF8Encoding]::new($false))
}
Write-Output 'Base pizzeria_db prête; server/.env est configuré.'
