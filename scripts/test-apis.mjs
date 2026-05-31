// Teste de conexao com todas as APIs configuradas
// Executar: node scripts/test-apis.mjs

import { createAgencia } from "../src/main.ts"
import * as dotenv from "dotenv"
import * as path from "path"
import * as fs from "fs"

async function testApis() {
  console.log("========================================")
  console.log("  TESTE DE CONEXAO - AGENCIA PORTAL MATRIX")
  console.log("========================================\n")

  // Carrega .env
  const envPath = path.resolve(process.cwd(), ".env")
  if (fs.existsSync(envPath)) {
    dotenv.config({ path: envPath })
  }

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

  console.log("Provedores configurados no .env:")
  console.log(`  GROQ:        ${env.groqApiKey ? "OK" : "FALTANDO"}`)
  console.log(`  OpenRouter:  ${env.openrouterApiKey ? "OK" : "FALTANDO"}`)
  console.log(`  Gemini:      ${env.geminiApiKey ? "OK" : "FALTANDO"}`)
  console.log(`  HuggingFace: ${env.huggingfaceApiKey ? "OK" : "FALTANDO"}`)
  console.log(`  Telegram:    ${env.telegramBotToken ? "OK" : "FALTANDO"}`)
  console.log(`  Supabase:    ${env.supabaseUrl ? "OK" : "FALTANDO"}`)
  console.log("")

  // Inicializa agencia
  const agencia = createAgencia(env)
  const status = agencia.status()
  console.log("Status da Agencia:")
  console.log(`  Nome: ${status.name}`)
  console.log(`  Modulos: ${status.modules.length}`)
  console.log(`  Providers ativos: ${status.providers.filter(p => p.enabled).length}/${status.providers.length}`)
  console.log("")

  // Teste GROQ
  console.log("--- Teste GROQ ---")
  if (env.groqApiKey) {
    try {
      const result = await agencia.jarvis.execute({
        capability: "text_generation",
        prompt: "Responda apenas: OK",
        options: { temperature: 0.1, maxTokens: 10 },
      })
      console.log(`  GROQ: ${result.success ? "OK" : "FALHA"} - ${result.success ? result.data : result.error}`)
    } catch (err) {
      console.log(`  GROQ: ERRO - ${err.message}`)
    }
  } else {
    console.log("  GROQ: SKIP (sem chave)")
  }

  // Teste OpenRouter
  console.log("--- Teste OpenRouter ---")
  if (env.openrouterApiKey) {
    try {
      const result = await agencia.jarvis.execute({
        capability: "text_generation",
        prompt: "Responda apenas: OK",
        options: { temperature: 0.1, maxTokens: 10 },
      })
      console.log(`  OpenRouter: ${result.success ? "OK" : "FALHA"} - ${result.success ? result.data : result.error}`)
    } catch (err) {
      console.log(`  OpenRouter: ERRO - ${err.message}`)
    }
  } else {
    console.log("  OpenRouter: SKIP (sem chave)")
  }

  // Teste Gemini
  console.log("--- Teste Gemini ---")
  if (env.geminiApiKey) {
    try {
      const result = await agencia.jarvis.execute({
        capability: "text_generation",
        prompt: "Responda apenas: OK",
        options: { temperature: 0.1, maxTokens: 10 },
      })
      console.log(`  Gemini: ${result.success ? "OK" : "FALHA"} - ${result.success ? result.data : result.error}`)
    } catch (err) {
      console.log(`  Gemini: ERRO - ${err.message}`)
    }
  } else {
    console.log("  Gemini: SKIP (sem chave)")
  }

  // Teste HuggingFace
  console.log("--- Teste HuggingFace ---")
  if (env.huggingfaceApiKey) {
    try {
      const result = await agencia.jarvis.execute({
        capability: "text_generation",
        prompt: "Responda apenas: OK",
        options: { temperature: 0.1, maxTokens: 10 },
      })
      console.log(`  HuggingFace: ${result.success ? "OK" : "FALHA"} - ${result.success ? result.data : result.error}`)
    } catch (err) {
      console.log(`  HuggingFace: ERRO - ${err.message}`)
    }
  } else {
    console.log("  HuggingFace: SKIP (sem chave)")
  }

  console.log("\n========================================")
  console.log("  TESTE CONCLUIDO")
  console.log("========================================")

  process.exit(0)
}

testApis().catch((err) => {
  console.error("Erro fatal:", err)
  process.exit(1)
})
