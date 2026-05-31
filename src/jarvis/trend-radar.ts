import type { Platform, TrendAnalysis, TrendSignal } from "./types"
import { JarvisCore } from "./core"

export class TrendRadar {
  private jarvis: JarvisCore
  private signalHistory: TrendSignal[] = []
  private lastScan: Map<Platform, number> = new Map()
  private scanCooldownMs = 60000

  constructor(jarvis: JarvisCore) {
    this.jarvis = jarvis
  }

  canScan(platform: Platform): boolean {
    const last = this.lastScan.get(platform)
    if (!last) return true
    return Date.now() - last > this.scanCooldownMs
  }

  getCooldownRemaining(platform: Platform): number {
    const last = this.lastScan.get(platform)
    if (!last) return 0
    return Math.max(0, this.scanCooldownMs - (Date.now() - last))
  }

  async scanPlatform(platform: Platform): Promise<TrendAnalysis> {
    this.lastScan.set(platform, Date.now())

    const prompt = `Analise as tendencias virais atuais no ${platform}. 
Retorne um JSON estruturado com:
- topHashtags: array das 5 hashtags mais populares
- topHooks: array dos 3 padroes de hook mais virais
- viralPatterns: array de 3 formatos emergentes
- recommendedActions: array de 2 estrategias de conteudo recomendadas

Responda em portugues. Retorne APENAS o JSON.`

    const response = await this.jarvis.execute({
      capability: "trend_analysis",
      prompt,
      options: { temperature: 0.3, maxTokens: 2000 },
    })

    const analysis: TrendAnalysis = {
      platform,
      signals: [],
      topHashtags: [],
      topHooks: [],
      viralPatterns: [],
      recommendedActions: [],
      generatedAt: new Date(),
    }

    if (response.success && typeof response.data === "string") {
      try {
        const cleaned = response.data.replace(/```json\s*/g, "").replace(/```\s*/g, "").trim()
        const parsed = JSON.parse(cleaned)
        analysis.topHashtags = parsed.topHashtags ?? []
        analysis.topHooks = parsed.topHooks ?? []
        analysis.viralPatterns = parsed.viralPatterns ?? []
        analysis.recommendedActions = parsed.recommendedActions ?? []
      } catch {
        analysis.recommendedActions = ["Analise indisponivel no momento"]
      }
    }

    this.jarvis.memory.record({
      type: "result",
      data: {
        action: "trend_scan",
        platform,
        hashtagsFound: analysis.topHashtags.length,
        patternsFound: analysis.viralPatterns.length,
      },
      tags: ["trend_radar", platform, "scan"],
    })

    return analysis
  }

  async scanAllPlatforms(): Promise<TrendAnalysis[]> {
    const platforms: Platform[] = ["tiktok", "instagram", "youtube", "kwai", "threads", "x"]
    const results: TrendAnalysis[] = []

    for (const platform of platforms) {
      if (!this.canScan(platform)) {
        continue
      }
      try {
        const analysis = await this.scanPlatform(platform)
        results.push(analysis)
      } catch {
        continue
      }
    }

    return results
  }

  async analyzeNiche(niche: string): Promise<{
    niche: string
    trendingTopics: string[]
    audienceInsights: string[]
    contentOpportunities: string[]
    estimatedDifficulty: "low" | "medium" | "high"
  }> {
    const prompt = `Analise o nicho "${niche}" para potencial viral.
Retorne JSON com:
- trendingTopics: 5 subtopicos em alta
- audienceInsights: 3 comportamentos chave do publico
- contentOpportunities: 3 gaps ou oportunidades de conteudo
- estimatedDifficulty: "low" | "medium" | "high"

Responda em portugues. Retorne APENAS o JSON.`

    const response = await this.jarvis.execute({
      capability: "trend_analysis",
      prompt,
      options: { temperature: 0.4, maxTokens: 1500 },
    })

    const result = {
      niche,
      trendingTopics: [] as string[],
      audienceInsights: [] as string[],
      contentOpportunities: [] as string[],
      estimatedDifficulty: "medium" as const,
    }

    if (response.success && typeof response.data === "string") {
      try {
        const cleaned = response.data.replace(/```json\s*/g, "").replace(/```\s*/g, "").trim()
        const parsed = JSON.parse(cleaned)
        result.trendingTopics = parsed.trendingTopics ?? []
        result.audienceInsights = parsed.audienceInsights ?? []
        result.contentOpportunities = parsed.contentOpportunities ?? []
        result.estimatedDifficulty = parsed.estimatedDifficulty ?? "medium"
      } catch {
        result.trendingTopics = ["Analise indisponivel"]
      }
    }

    this.jarvis.memory.record({
      type: "result",
      data: { action: "niche_analysis", niche, difficulty: result.estimatedDifficulty },
      tags: ["trend_radar", "niche", niche],
    })

    return result
  }

  recordSignal(signal: TrendSignal): void {
    this.signalHistory.push(signal)
    if (this.signalHistory.length > 1000) {
      this.signalHistory = this.signalHistory.slice(-1000)
    }
  }

  getHistory(options?: { platform?: Platform; limit?: number }): TrendSignal[] {
    let filtered = this.signalHistory
    if (options?.platform) {
      filtered = filtered.filter((s) => s.platform === options.platform)
    }
    return filtered.slice(-(options?.limit ?? 50))
  }
}
