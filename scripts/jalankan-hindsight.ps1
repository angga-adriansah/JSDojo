# Menjalankan daemon Hindsight dengan 9router sebagai LLM.
#
# KENAPA BERKAS INI ADA:
#   Daemon Hindsight berhenti di preflight karena tidak menemukan kunci LLM
#   (`daemon_no_llm`): tanpa LLM ia tidak bisa mengekstrak fakta dari percakapan,
#   jadi memori proyek tidak pernah terisi. Mesin ini sudah punya 9router di
#   port 20128 yang menyediakan endpoint kompatibel-OpenAI, jadi tidak perlu
#   kunci berbayar.
#
# KENAPA `--harness opencode2`:
#   `daemon-start.js` membaca konfigurasi per-harness. opencode2 adalah harness
#   yang benar-benar dipakai sesi ini, jadi bank dan log-nya sama dengan yang
#   dibaca plugin.

$ErrorActionPreference = 'Stop'

$routerKey = 'sk-0a6448c61920243e-xrb5az-d3417149'
$routerUrl = 'http://127.0.0.1:20128/v1'

$env:HINDSIGHT_API_LLM_PROVIDER = 'openai'
$env:HINDSIGHT_API_LLM_MODEL = 'tokenharbor/deepseek-v4.1-flash:free'
$env:HINDSIGHT_API_LLM_BASE_URL = $routerUrl
$env:HINDSIGHT_API_LLM_API_KEY = $routerKey

Set-Location 'C:\Users\angga\.hindsight\coding-agents'
node dist/daemon-start.js --harness opencode2
