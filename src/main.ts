import { JarvisCore } from "./jarvis/core"
import { TrendRadar } from "./jarvis/trend-radar"
import { ContentFactory } from "./jarvis/content-factory"
import { ViralEngine } from "./jarvis/viral-engine"
import { SocialDistributionEngine } from "./jarvis/social-distribution"
import { GamificationEngine } from "./jarvis/gamification"
import { AffiliateEngine } from "./jarvis/affiliate-engine"
import { PolicyIntelligence } from "./jarvis/policy-intelligence"
import { DiscordNeuralLayer } from "./jarvis/discord-neural"
import { InfinitePayCore } from "./jarvis/infinitepay-core"
import { MatrixPipeline } from "./matrix/pipeline"
import type { EnvConfig } from "./jarvis/types"

export interface AgenciaPortalMatrix {
  jarvis: JarvisCore
  trendRadar: TrendRadar
  contentFactory: ContentFactory
  viralEngine: ViralEngine
  distribution: SocialDistributionEngine
  gamification: GamificationEngine
  affiliate: AffiliateEngine
  policy: PolicyIntelligence
  discord: DiscordNeuralLayer
  payments: InfinitePayCore
  pipeline: MatrixPipeline
  status: () => {
    name: string
    version: string
    modules: string[]
    providers: { id: string; enabled: boolean }[]
    memorySize: number
    governanceRules: number
  }
}

export function createAgencia(env?: Partial<EnvConfig>): AgenciaPortalMatrix {
  const jarvis = new JarvisCore()

  if (env) {
    jarvis.configureFromEnv({
      supabaseUrl: env.supabaseUrl ?? "",
      supabaseAnonKey: env.supabaseAnonKey ?? "",
      groqApiKey: env.groqApiKey ?? "",
      openrouterApiKey: env.openrouterApiKey ?? "",
      geminiApiKey: env.geminiApiKey ?? "",
      huggingfaceApiKey: env.huggingfaceApiKey ?? "",
      telegramBotToken: env.telegramBotToken ?? "",
      googleClientId: env.googleClientId ?? "",
      googleClientSecret: env.googleClientSecret ?? "",
    })
  }

  const trendRadar = new TrendRadar(jarvis)
  const contentFactory = new ContentFactory(jarvis)
  const viralEngine = new ViralEngine(jarvis)
  const distribution = new SocialDistributionEngine(jarvis)
  const gamification = new GamificationEngine()
  const affiliate = new AffiliateEngine()
  const policy = new PolicyIntelligence()
  const discord = new DiscordNeuralLayer()
  const payments = new InfinitePayCore()

  const pipeline = new MatrixPipeline({
    jarvis,
    trendRadar,
    contentFactory,
    viralEngine,
    distribution,
    policy,
  })

  const agencia: AgenciaPortalMatrix = {
    jarvis,
    trendRadar,
    contentFactory,
    viralEngine,
    distribution,
    gamification,
    affiliate,
    policy,
    discord,
    payments,
    pipeline,
    status: () => {
      const s = jarvis.getStatus()
      return {
        name: "Agência Portal Matrix",
        version: "1.0.0",
        modules: [
          "JarvisCore", "Governance", "Memory", "ContentFactory",
          "ViralEngine", "TrendRadar", "SocialDistribution",
          "Gamification", "Affiliate", "PolicyIntelligence",
          "DiscordNeural", "InfinitePay", "MatrixPipeline",
        ],
        providers: s.providers.map((p) => ({ id: p.id, enabled: p.enabled })),
        memorySize: s.memorySize,
        governanceRules: s.governanceStats.totalRules,
      }
    },
  }

  jarvis.memory.record({
    type: "decision",
    data: { action: "agencia_created", timestamp: new Date().toISOString() },
    tags: ["agencia", "bootstrap"],
  })

  return agencia
}

export type { JarvisCore, EnvConfig } from "./jarvis/types"
