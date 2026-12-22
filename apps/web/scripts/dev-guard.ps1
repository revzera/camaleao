<#
  dev-guard.ps1 - Supervisor com trava de seguranca para `next dev`.

  Por que existe: neste projeto (Windows + Turbopack), rodar o dev server e
  reinicia-lo varias vezes acaba deixando workers do Turbopack orfaos rodando.
  Eles se acumulam ate estourar CPU/RAM/SSD em 100% e travar a maquina inteira,
  exigindo reboot. Este wrapper resolve as duas frentes:

    1. TEARDOWN GARANTIDO: ao sair (Ctrl+C ou fim do processo), mata a arvore
       INTEIRA de descendentes do dev server. Isso elimina o acumulo de orfaos,
       que e a causa raiz do problema.

    2. WATCHDOG: a cada IntervalSec segundos conta os processos node e soma a
       RAM da arvore. Se passar dos limites por Strikes leituras seguidas, mata
       tudo automaticamente e avisa o motivo, antes de travar a maquina.

  Uso:
    npm run dev:safe
    powershell -ExecutionPolicy Bypass -File scripts/dev-guard.ps1 -MaxNodeProcs 20 -MaxRamGB 8
#>

param(
  [int]$MaxNodeProcs = 16,   # numero de processos node na arvore que dispara a trava
  [double]$MaxRamGB  = 6,    # RAM agregada (GB) da arvore que dispara a trava
  [int]$IntervalSec  = 3,    # intervalo de verificacao
  [int]$Strikes      = 2,    # leituras ruins seguidas antes de matar
  [string]$Script    = "dev" # script do package.json a rodar (ex.: dev:webpack)
)

$ErrorActionPreference = 'Stop'

# Enumera todos os descendentes (recursivo) de um PID, via CIM.
function Get-Descendants([int]$rootPid) {
  $all = Get-CimInstance Win32_Process -Property ProcessId,ParentProcessId,Name,WorkingSetSize
  $byParent = @{}
  foreach ($p in $all) {
    $parent = [int]$p.ParentProcessId
    if (-not $byParent.ContainsKey($parent)) { $byParent[$parent] = New-Object System.Collections.ArrayList }
    [void]$byParent[$parent].Add($p)
  }
  $result = New-Object System.Collections.ArrayList
  $stack = New-Object System.Collections.Stack
  $stack.Push($rootPid)
  while ($stack.Count -gt 0) {
    $cur = [int]$stack.Pop()
    if ($byParent.ContainsKey($cur)) {
      foreach ($child in $byParent[$cur]) {
        [void]$result.Add($child)
        $stack.Push([int]$child.ProcessId)
      }
    }
  }
  return $result
}

# Mata a arvore inteira (descendentes primeiro, depois a raiz).
function Stop-Tree([int]$rootPid) {
  foreach ($p in (Get-Descendants $rootPid)) {
    try { Stop-Process -Id $p.ProcessId -Force -ErrorAction SilentlyContinue } catch {}
  }
  try { Stop-Process -Id $rootPid -Force -ErrorAction SilentlyContinue } catch {}
}

Write-Host "dev-guard: iniciando 'npm run $Script' com trava de seguranca..." -ForegroundColor Cyan
Write-Host "dev-guard: limites -> node procs > $MaxNodeProcs OU RAM > $MaxRamGB GB por $Strikes leituras seguidas" -ForegroundColor DarkGray

$proc = Start-Process -FilePath "npm.cmd" -ArgumentList "run",$Script -PassThru -NoNewWindow
$rootPid = $proc.Id
$strikeCount = 0

try {
  while (-not $proc.HasExited) {
    Start-Sleep -Seconds $IntervalSec
    if ($proc.HasExited) { break }

    $nodes = @(Get-Descendants $rootPid | Where-Object { $_.Name -eq 'node.exe' })
    $count = $nodes.Count
    $ramGB = 0
    if ($count -gt 0) {
      $ramGB = [math]::Round((($nodes | Measure-Object -Property WorkingSetSize -Sum).Sum / 1GB), 2)
    }

    if ($count -gt $MaxNodeProcs -or $ramGB -gt $MaxRamGB) {
      $strikeCount++
      Write-Host "dev-guard: ALERTA ($strikeCount/$Strikes) -> node procs=$count, RAM=$ramGB GB" -ForegroundColor Red
      if ($strikeCount -ge $Strikes) {
        Write-Host "dev-guard: LIMITE ESTOURADO. Matando o dev server pra proteger a maquina." -ForegroundColor Red
        Stop-Tree $rootPid
        break
      }
    }
    elseif ($strikeCount -gt 0) {
      Write-Host "dev-guard: normalizou (node procs=$count, RAM=$ramGB GB)" -ForegroundColor DarkGray
      $strikeCount = 0
    }
  }
}
finally {
  # Roda em saida normal, erro OU Ctrl+C. Garante que nada fica orfao.
  if (-not $proc.HasExited) {
    Write-Host "dev-guard: encerrando o dev server e toda a arvore de processos..." -ForegroundColor Yellow
    Stop-Tree $rootPid
  }
  Write-Host "dev-guard: finalizado." -ForegroundColor Cyan
}
