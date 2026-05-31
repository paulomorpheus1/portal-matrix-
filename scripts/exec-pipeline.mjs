import fs from "fs"
import path from "path"
import { fileURLToPath } from "url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// Carrega .env manualmente
function loadEnv() {
  const envPath = path.resolve(__dirname, "..", ".env")
  const content = fs.readFileSync(envPath, "utf-8")
  const vars: Record<string, string> = {}
  for (const line of content.split("\n")) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith("#")) continue
    const eq = trimmed.indexOf("=")
    if (eq === -1) continue
    vars[trimmed.slice(0, eq)] = trimmed.slice(eq + 1)
  }
  return vars
}

const env = loadEnv()
const GROQ_KEY = env["GROQ_API_KEY"] || env["VITE_GROQ_API_KEY"] || ""
const GEMINI_KEY = env["GEMINI_API_KEY"] || ""
const SUPABASE_URL = env["VITE_SUPABASE_URL"] || ""
const SUPABASE_ANON = env["VITE_SUPABASE_ANON_KEY"] || ""

// --- PROVIDERS REAIS ---
async function groqChat(prompt: string, options?: Record<string, unknown>) {
  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${GROQ_KEY}`,
    },
    body: JSON.stringify({
      model: (options?.model as string) ?? "llama-3.3-70b-versatile",
      messages: [{ role: "user", content: prompt }],
      temperature: options?.temperature ?? 0.7,
      max_tokens: options?.maxTokens ?? 4096,
    }),
  })
  if (!res.ok) throw new Error(`Groq ${res.status}: ${await res.text()}`)
  const data = await res.json()
  return data.choices?.[0]?.message?.content ?? ""
}

// --- EXECUCAO ---
async function main() {
  const startTotal = Date.now()
  console.log("============================================")
  console.log("  MATRIX PIPELINE - EXECUCAO REAL")
  console.log("============================================")
  console.log(`  Inicio: ${new Date().toISOString()}`)
  console.log(`  Groq: ${GROQ_KEY ? "CONFIGURADO" : "FALTANDO"}`)
  console.log(`  Gemini: ${GEMINI_KEY ? "CONFIGURADO" : "FALTANDO"}`)
  console.log(`  Supabase: ${SUPABASE_URL ? "CONFIGURADO" : "FALTANDO"}`)
  console.log("============================================\n")

  const results: { stage: string; success: boolean; duration: number; data?: unknown }[] = []

  // 1. DETECT - Tendencias via Groq
  console.log("[DETECT] Escaneando tendencias em 6 plataformas...")
  const t1 = Date.now()
  const detectPrompts = [
    "tiktok", "instagram", "youtube", "kwai", "threads", "x"
  ].map(async (platform) => {
    const prompt = `Analise as tendencias virais atuais no ${platform} no Brasil em maio de 2026.
Retorne um JSON com:
- topHashtags: array das 5 hashtags mais populares
- topHooks: array dos 3 padroes de hook mais virais
- viralPatterns: array de 3 formatos emergentes

Responda em portugues. Retorne APENAS o JSON.`
    try {
      const response = await groqChat(prompt, { temperature: 0.3 })
      const cleaned = response.replace(/```json\s*/g, "").replace(/```\s*/g, "").trim()
      const parsed = JSON.parse(cleaned)
      console.log(`  ${platform}: ${parsed.topHashtags?.slice(0, 3).join(", ") || "ok"}`)
      return { platform, ...parsed }
    } catch (err) {
      console.error(`  ${platform}: erro - ${err instanceof Error ? err.message : "desconhecido"}`)
      return { platform, topHashtags: [], topHooks: [], viralPatterns: [] }
    }
  })
  const detectData = await Promise.all(detectPrompts)
  const detectMs = Date.now() - t1
  const detectSuccess = detectData.some(d => d.topHashtags.length > 0)
  console.log(`[DETECT] ${detectSuccess ? "OK" : "PARCIAL"} - ${detectMs}ms\n`)
  results.push({ stage: "DETECT", success: detectSuccess, duration: detectMs, data: detectData })

  // 2. ANALYZE - Definir alvos de conteudo
  console.log("[ANALYZE] Definindo alvos de conteudo...")
  const t2 = Date.now()
  const targets: { platform: string; topic: string }[] = []
  for (const d of detectData) {
    if (d.topHashtags?.length > 0) {
      targets.push({ platform: d.platform, topic: d.topHashtags[0] })
    }
  }
  const analyzeMs = Date.now() - t2
  console.log(`[ANALYZE] ${targets.length} alvos definidos - ${analyzeMs}ms\n`)
  results.push({ stage: "ANALYZE", success: targets.length > 0, duration: analyzeMs, data: targets })

  // 3. FORGE - Gerar hooks via Groq
  console.log("[FORGE] Gerando conteudo para cada alvo...")
  const t3 = Date.now()
  const forgeData: { platform: string; hook: string; full: string }[] = []
  for (const target of targets.slice(0, 3)) {
    try {
      const hook = await groqChat(
        `Crie um hook viral para ${target.platform} sobre: "${target.topic}". Maximo 100 caracteres. Retorne APENAS o hook.`,
        { temperature: 0.8 }
      )
      const caption = await groqChat(
        `Crie uma legenda curta para ${target.platform} sobre "${target.topic}" usando o hook: "${hook}". Tom: persuasivo, direto. Inclua CTA. Maximo 200 caracteres. Retorne APENAS a legenda.`,
        { temperature: 0.7 }
      )
      console.log(`  ${target.platform}: "${hook.slice(0, 60)}..."`)
      forgeData.push({ platform: target.platform, hook: hook.trim(), full: caption.trim() })
    } catch (err) {
      console.error(`  ${target.platform}: erro - ${err instanceof Error ? err.message : ""}`)
    }
  }
  const forgeMs = Date.now() - t3
  const forgeSuccess = forgeData.length > 0
  console.log(`[FORGE] ${forgeData.length} conteudos gerados - ${forgeMs}ms\n`)
  results.push({ stage: "FORGE", success: forgeSuccess, duration: forgeMs, data: forgeData })

  // 4. REPORT
  console.log("[REPORT] Gerando relatorio final...")
  const t4 = Date.now()
  const totalMs = Date.now() - startTotal
  const report = {
    timestamp: new Date().toISOString(),
    pipelineDuration: totalMs,
    stages: results,
    summary: {
      detect: detectData.map(d => ({ platform: d.platform, hashtags: d.topHashtags?.slice(0, 3) })),
      contentGenerated: forgeData.map(d => ({ platform: d.platform, hook: d.hook })),
    },
  }
  const reportMs = Date.now() - t4
  
  // Salva relatorio
  const reportDir = path.resolve(__dirname, "..", "reports")
  if (!fs.existsSync(reportDir)) fs.mkdirSync(reportDir, { recursive: true })
  const reportFile = path.join(reportDir, `pipeline_${Date.now()}.json`)
  fs.writeFileSync(reportFile, JSON.stringify(report, null, 2))
  
  results.push({ stage: "REPORT", success: true, duration: reportMs })

  // OUTPUT FINAL
  console.log("\n============================================")
  console.log("  PIPELINE EXECUTADO COM SUCESSO!")
  console.log("============================================")
  console.log(`  Duração total: ${totalMs}ms (${(totalMs / 1000).toFixed(1)}s)`)
  console.log(`  Plataformas analisadas: ${detectData.length}`)
  console.log(`  Conteudos gerados: ${forgeData.length}`)
  console.log(`  Relatorio salvo: reports/pipeline_${Date.now()}.json`)
  console.log("============================================")
  
  // Mostra conteudos gerados
  if (forgeData.length > 0) {
    console.log("\n📦 CONTEUDOS GERADOS:")
    console.log("────────────────────")
    for (const c of forgeData) {
      console.log(`\n[${c.platform.toUpperCase()}]`)
      console.log(`  Hook: ${c.hook}`)
      console.log(`  Legenda: ${c.full.slice(0, 150)}${c.full.length > 150 ? "..." : ""}`)
    }
  }
  
  console.log("\n")
  process.exit(0)
}

main().catch(err => {
  console.error("[FATAL]", err)
  process.exit(1)
})
