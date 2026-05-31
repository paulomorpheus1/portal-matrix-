import { JarvisCore } from "../jarvis/core"
import { TrendRadar } from "../jarvis/trend-radar"
import { ContentFactory } from "../jarvis/content-factory"
import { ViralEngine } from "../jarvis/viral-engine"
import { SocialDistributionEngine } from "../jarvis/social-distribution"
import { PolicyIntelligence } from "../jarvis/policy-intelligence"
import type { PipelineResult, TrendAnalysis, Platform, ClientConfig } from "../jarvis/types"

export interface MatrixContext {
  jarvis: JarvisCore
  trendRadar: TrendRadar
  contentFactory: ContentFactory
  viralEngine: ViralEngine
  distribution: SocialDistributionEngine
  policy: PolicyIntelligence
  client?: ClientConfig
  niche?: string
}

export class MatrixPipeline {
  private ctx: MatrixContext

  constructor(ctx: MatrixContext) {
    this.ctx = ctx
  }

  async executeFull(client?: ClientConfig): Promise<PipelineResult[]> {
    const results: PipelineResult[] = []

    const detect = await this.detect()
    results.push(detect)
    if (!detect.success) return results

    const analyze = await this.analyze(detect.data as TrendAnalysis[])
    results.push(analyze)
    if (!analyze.success) return results

    const forge = await this.forge(analyze.data as { platform: Platform; topic: string }[])
    results.push(forge)
    if (!forge.success) return results

    const distribute = await this.distribute(forge.data as { platform: Platform; content: string }[], client)
    results.push(distribute)

    const report = await this.report(results, client)
    results.push(report)

    return results
  }

  async detect(): Promise<PipelineResult> {
    const start = Date.now()
    try {
      const trends = await this.ctx.trendRadar.scanAllPlatforms()

      this.ctx.jarvis.memory.record({
        type: "result",
        data: { action: "pipeline_detect", platforms: trends.length, trends: trends.map(t => ({ platform: t.platform, hashtags: t.topHashtags.slice(0, 3) })) },
        tags: ["matrix_pipeline", "detect"],
      })

      return { stage: "DETECT", success: true, data: trends, durationMs: Date.now() - start }
    } catch (error) {
      return { stage: "DETECT", success: false, error: String(error), durationMs: Date.now() - start }
    }
  }

  async analyze(trends: TrendAnalysis[]): Promise<PipelineResult> {
    const start = Date.now()
    try {
      const targets: { platform: Platform; topic: string }[] = []

      for (const trend of trends) {
        const topic = trend.topHashtags[0] || trend.viralPatterns[0] || `${trend.platform} trends`
        targets.push({ platform: trend.platform, topic })
      }

      return { stage: "ANALYZE", success: true, data: targets, durationMs: Date.now() - start }
    } catch (error) {
      return { stage: "ANALYZE", success: false, error: String(error), durationMs: Date.now() - start }
    }
  }

  async forge(targets: { platform: Platform; topic: string }[]): Promise<PipelineResult> {
    const start = Date.now()
    try {
      const contents: { platform: Platform; content: string }[] = []

      for (const target of targets.slice(0, 3)) {
        const hook = await this.ctx.contentFactory.generateHook(target.topic, target.platform)
        const cta = "Link na bio. Comenta o que achou!"
        const content = `${hook}\n\n${cta}`
        contents.push({ platform: target.platform, content })
      }

      return { stage: "FORGE", success: true, data: contents, durationMs: Date.now() - start }
    } catch (error) {
      return { stage: "FORGE", success: false, error: String(error), durationMs: Date.now() - start }
    }
  }

  async distribute(contents: { platform: Platform; content: string }[], client?: ClientConfig): Promise<PipelineResult> {
    const start = Date.now()
    try {
      const results = []

      for (const item of contents) {
        const result = await this.ctx.distribution.publish({
          platform: item.platform,
          content: item.content,
        })
        results.push(result)
      }

      return { stage: "DISTRIBUTE", success: true, data: results, durationMs: Date.now() - start }
    } catch (error) {
      return { stage: "DISTRIBUTE", success: false, error: String(error), durationMs: Date.now() - start }
    }
  }

  async report(pipelineResults: PipelineResult[], client?: ClientConfig): Promise<PipelineResult> {
    const start = Date.now()
    try {
      const successCount = pipelineResults.filter(r => r.success).length
      const totalCount = pipelineResults.length
      const totalTime = pipelineResults.reduce((sum, r) => sum + r.durationMs, 0)

      const report = {
        clientName: client?.name ?? "Sistema",
        status: successCount === totalCount ? "Operacional" : "Parcial",
        stages: pipelineResults.map(r => ({ stage: r.stage, success: r.success, ms: r.durationMs })),
        totalTime,
        timestamp: new Date().toISOString(),
      }

      this.ctx.jarvis.memory.record({
        type: "result",
        data: report,
        tags: ["matrix_pipeline", "report", client?.status ?? "system"],
      })

      return { stage: "REPORT", success: true, data: report, durationMs: Date.now() - start }
    } catch (error) {
      return { stage: "REPORT", success: false, error: String(error), durationMs: Date.now() - start }
    }
  }

  async generateNicheStrategy(niche: string, client?: ClientConfig): Promise<PipelineResult> {
    const start = Date.now()
    try {
      const nicheData = await this.ctx.trendRadar.analyzeNiche(niche)
      const platform = "tiktok" as Platform
      const blueprint = await this.ctx.viralEngine.generateBlueprint(platform, niche, "gerar leads")

      return {
        stage: "NICHE_STRATEGY",
        success: true,
        data: {
          nicheAnalysis: nicheData,
          contentBlueprint: blueprint,
          client: client ? { name: client.name, business: client.businessName } : null,
        },
        durationMs: Date.now() - start,
      }
    } catch (error) {
      return { stage: "NICHE_STRATEGY", success: false, error: String(error), durationMs: Date.now() - start }
    }
  }
}
