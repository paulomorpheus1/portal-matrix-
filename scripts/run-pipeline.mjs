// Matrix Pipeline Runner - Execucao unica do pipeline
// Importa e executa o pipeline completo da Agencia Portal Matrix

import { createAgencia } from "../src/main.ts"

async function main() {
  console.log("[Pipeline] Inicializando Agencia Portal Matrix...")

  // Carrega env do .env
  const env = {
    supabaseUrl: process.env.VITE_SUPABASE_URL ?? "",
    supabaseAnonKey: process.env.VITE_SUPABASE_ANON_KEY ?? "",
    groqApiKey: process.env.GROQ_API_KEY ?? "",
    openrouterApiKey: process.env.OPENROUTER_API_KEY ?? "",
    geminiApiKey: process.env.GEMINI_API_KEY ?? "",
    huggingfaceApiKey: process.env.HUGGINGFACE_API_KEY ?? "",
    telegramBotToken: process.env.TELEGRAM_BOT_TOKEN ?? "",
    googleClientId: process.env.GOOGLE_CLIENT_ID ?? "",
    googleClientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
  }

  // Cria a agencia
  const agencia = createAgencia(env)

  console.log("[Pipeline] Status:", JSON.stringify(agencia.status(), null, 2))

  // Executa pipeline de deteccao de tendencias
  console.log("[Pipeline] Executando DETECT...")
  const detectResult = await agencia.pipeline.detect()
  console.log(`[Pipeline] DETECT: ${detectResult.success ? "OK" : "FALHA"} (${detectResult.durationMs}ms)`)

  if (detectResult.success) {
    const trends = detectResult.data
    console.log(`[Pipeline] Tendencias detectadas: ${trends.length} plataformas`)

    // ANALYZE
    console.log("[Pipeline] Executando ANALYZE...")
    const analyzeResult = await agencia.pipeline.analyze(trends)
    console.log(`[Pipeline] ANALYZE: ${analyzeResult.success ? "OK" : "FALHA"} (${analyzeResult.durationMs}ms)`)

    if (analyzeResult.success) {
      // FORGE
      console.log("[Pipeline] Executando FORGE...")
      const forgeResult = await agencia.pipeline.forge(analyzeResult.data)
      console.log(`[Pipeline] FORGE: ${forgeResult.success ? "OK" : "FALHA"} (${forgeResult.durationMs}ms)`)

      if (forgeResult.success) {
        // DISTRIBUTE
        console.log("[Pipeline] Executando DISTRIBUTE...")
        const distributeResult = await agencia.pipeline.distribute(forgeResult.data)
        console.log(`[Pipeline] DISTRIBUTE: ${distributeResult.success ? "OK" : "FALHA"} (${distributeResult.durationMs}ms)`)

        // REPORT
        console.log("[Pipeline] Gerando relatorio...")
        const reportResult = await agencia.pipeline.report([detectResult, analyzeResult, forgeResult, distributeResult])
        console.log(`[Pipeline] REPORT: ${reportResult.success ? "OK" : "FALHA"} (${reportResult.durationMs}ms)`)
      }
    }
  }

  // Resumo
  const status = agencia.status()
  console.log("\n========================================")
  console.log("  RESUMO DO PIPELINE")
  console.log("========================================")
  console.log(`  Memoria Jarvis: ${status.memorySize} entradas`)
  console.log(`  Providers ativos: ${status.providers.filter(p => p.enabled).length}/${status.providers.length}`)
  console.log(`  Regras de governanca: ${status.governanceRules}`)
  console.log(`  Modulos: ${status.modules.length}`)
  console.log("========================================")

  process.exit(0)
}

main().catch((err) => {
  console.error("[Pipeline] Erro fatal:", err)
  process.exit(1)
})
