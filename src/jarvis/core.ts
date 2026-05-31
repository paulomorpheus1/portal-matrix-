import type { AIProviderInterface, CapabilityRequest, CapabilityResponse, ProviderId, EnvConfig } from "./types"
import { GovernanceLayer } from "./governance"
import { JarvisMemory } from "./memory"
import type { ProviderConfig } from "./providers/types"
import { createGroqProvider, createOpenRouterProvider, createGeminiProvider, createHuggingFaceProvider } from "./providers"

export class JarvisCore {
  public governance: GovernanceLayer
  public memory: JarvisMemory
  private providers: Map<ProviderId, AIProviderInterface> = new Map()
  private fallbackChains: Map<Capability, ProviderId[]> = new Map()

  constructor() {
    this.governance = new GovernanceLayer()
    this.memory = new JarvisMemory()

    this.initDefaultFallbackChains()
  }

  private initDefaultFallbackChains(): void {
    this.fallbackChains.set("text_generation", ["groq", "openrouter", "gemini", "huggingface"])
    this.fallbackChains.set("image_generation", ["huggingface", "openrouter", "gemini"])
    this.fallbackChains.set("embeddings", ["openrouter", "gemini"])
    this.fallbackChains.set("transcription", ["groq"])
    this.fallbackChains.set("trend_analysis", ["gemini", "groq", "openrouter"])
    this.fallbackChains.set("analytics", ["groq", "openrouter", "gemini"])
    this.fallbackChains.set("compliance", ["groq", "gemini"])
    this.fallbackChains.set("moderation", ["openrouter", "groq"])
  }

  configureFromEnv(env: EnvConfig): void {
    if (env.groqApiKey) {
      this.configureProvider("groq", { apiKey: env.groqApiKey })
    }
    if (env.openrouterApiKey) {
      this.configureProvider("openrouter", { apiKey: env.openrouterApiKey })
    }
    if (env.geminiApiKey) {
      this.configureProvider("gemini", { apiKey: env.geminiApiKey })
    }
    if (env.huggingfaceApiKey) {
      this.configureProvider("huggingface", { apiKey: env.huggingfaceApiKey })
    }
  }

  configureProvider(id: ProviderId, config: ProviderConfig): void {
    let provider: AIProviderInterface | null = null

    switch (id) {
      case "groq":
        provider = createGroqProvider(config)
        break
      case "openrouter":
        provider = createOpenRouterProvider(config)
        break
      case "gemini":
        provider = createGeminiProvider(config)
        break
      case "huggingface":
        provider = createHuggingFaceProvider(config)
        break
      default:
        console.warn(`Provider ${id} not implemented yet`)
        return
    }

    this.providers.set(id, provider)

    this.memory.record({
      type: "decision",
      data: { action: "provider_configured", provider: id, enabled: !!config.apiKey },
      tags: ["provider", id],
    })
  }

  getProvider(id: ProviderId): AIProviderInterface | undefined {
    return this.providers.get(id)
  }

  getEnabledProviders(): AIProviderInterface[] {
    return Array.from(this.providers.values()).filter((p) => p.enabled)
  }

  getConnectedProviders(): { id: ProviderId; name: string; capabilities: string[] }[] {
    return Array.from(this.providers.entries())
      .filter(([_, p]) => p.enabled)
      .map(([id, p]) => ({
        id,
        name: p.name,
        capabilities: [...p.capabilities],
      }))
  }

  setFallbackChain(capability: Capability, order: ProviderId[]): void {
    this.fallbackChains.set(capability, order)
  }

  async execute(
    request: CapabilityRequest,
    context?: {
      userId?: string
      tenantId?: string
      userPlan?: string
      creditsRemaining?: number
      requestsThisMinute?: number
      permissions?: string[]
    }
  ): Promise<CapabilityResponse> {
    const ctx = {
      userId: context?.userId ?? "anonymous",
      tenantId: context?.tenantId ?? "default",
      userPlan: context?.userPlan ?? "free",
      creditsRemaining: context?.creditsRemaining ?? 10,
      requestsThisMinute: context?.requestsThisMinute ?? 0,
      permissions: context?.permissions ?? [],
    }

    const governance = await this.governance.evaluate(request, ctx)
    if (!governance.allowed) {
      return {
        success: false,
        providerUsed: "groq",
        cost: 0,
        latencyMs: 0,
        error: governance.reason,
      }
    }

    const startTime = Date.now()
    const chain = this.fallbackChains.get(request.capability) ?? ["groq"]

    for (const providerId of chain) {
      const provider = this.providers.get(providerId)
      if (!provider?.enabled) continue
      if (!provider.capabilities.includes(request.capability)) continue

      try {
        let result: unknown

        switch (request.capability) {
          case "image_generation":
            result = await provider.generateImage?.(request.prompt, request.options)
            break
          case "transcription":
            result = await provider.transcribe?.(request.prompt, request.options)
            break
          case "embeddings":
            result = await provider.embeddings?.(request.prompt, request.options)
            break
          default:
            result = await provider.generateText?.(request.prompt, request.options)
        }

        const latency = Date.now() - startTime

        this.memory.record({
          type: "result",
          data: {
            capability: request.capability,
            provider: providerId,
            latency,
            promptLength: request.prompt.length,
            success: true,
          },
          tags: ["execution", request.capability, providerId],
        })

        return {
          success: true,
          data: result,
          providerUsed: providerId,
          cost: provider.costPerCall,
          latencyMs: latency,
        }
      } catch (error) {
        this.memory.record({
          type: "result",
          data: {
            capability: request.capability,
            provider: providerId,
            error: String(error),
            success: false,
          },
          tags: ["execution", "error", providerId],
        })
        continue
      }
    }

    return {
      success: false,
      providerUsed: "groq",
      cost: 0,
      latencyMs: Date.now() - startTime,
      error: "All providers failed for this capability",
    }
  }

  async executeParallel(
    requests: CapabilityRequest[],
    context?: { userId?: string }
  ): Promise<CapabilityResponse[]> {
    return Promise.all(
      requests.map((req) =>
        this.execute(req, { ...context, requestsThisMinute: 0 })
      )
    )
  }

  getStatus(): {
    providers: { id: ProviderId; name: string; enabled: boolean; capabilities: string[] }[]
    memorySize: number
    governanceStats: { totalRules: number; enabledRules: number; recentBlocks: number }
  } {
    return {
      providers: Array.from(this.providers.values()).map((p) => ({
        id: p.id,
        name: p.name,
        enabled: p.enabled,
        capabilities: [...p.capabilities],
      })),
      memorySize: this.memory.getAll().length,
      governanceStats: this.governance.getStats(),
    }
  }
}
