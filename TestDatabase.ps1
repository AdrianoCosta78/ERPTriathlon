# Script para testar a conexão com o SQL Server LocalDB
Write-Host "=== Testando Conexão com SQL Server LocalDB ===" -ForegroundColor Cyan

# Verifica se o SQL Server LocalDB está rodando
$localDbInstances = sqllocaldb info
Write-Host "`nInstâncias LocalDB encontradas:" -ForegroundColor Yellow
$localDbInstances

# Tenta listar os bancos de dados
Write-Host "`n=== Tentando conectar e listar bancos ===" -ForegroundColor Cyan
try {
    $connectionString = "Server=(localdb)\mssqllocaldb;Integrated Security=true;TrustServerCertificate=true"
    $connection = New-Object System.Data.SqlClient.SqlConnection($connectionString)
    $connection.Open()
    
    $command = $connection.CreateCommand()
    $command.CommandText = "SELECT name FROM sys.databases WHERE name = 'SOMOSTriERP'"
    $reader = $command.ExecuteReader()
    
    if ($reader.Read()) {
        Write-Host "✓ Banco SOMOSTriERP encontrado!" -ForegroundColor Green
    } else {
        Write-Host "✗ Banco SOMOSTriERP NÃO encontrado" -ForegroundColor Red
        Write-Host "`nBancos de dados existentes:" -ForegroundColor Yellow
        $command2 = $connection.CreateCommand()
        $command2.CommandText = "SELECT name FROM sys.databases WHERE database_id > 4 ORDER BY name"
        $reader2 = $command2.ExecuteReader()
        while ($reader2.Read()) {
            Write-Host "  - $($reader2['name'])" -ForegroundColor White
        }
        $reader2.Close()
    }
    
    $reader.Close()
    $connection.Close()
} catch {
    Write-Host "✗ Erro ao conectar: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n=== Fim do teste ===" -ForegroundColor Cyan


