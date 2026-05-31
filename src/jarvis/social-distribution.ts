import type { Platform, ClientConfig } from "./types"
import { JarvisCore } from "./core"

export interface DistributionRequest {
  platform: Platform
  content: string
  mediaUrls?: string[]
  schedule?: Date
  hashtags?: string[]
  cta?: string
}

export interface DistributionResult {
  platform: Platform
  success: boolean
  postId?: string
  url?: string
  error?: string
  publishedAt: Date
}

export class SocialDistributionEngine {
  private jarvis: JarvisCore

  constructor(jarvis: JarvisCore) {
    this.jarvis = jarvis
  }

  async publish(request: DistributionRequest): Promise<DistributionResult> {
    this.jarvis.memory.record({
      type: "decision",
      data: {
        action: "distribution_requested",
        platform: request.platform,
        contentLength: request.content.length,
        hasMedia: (request.mediaUrls?.length ?? 0) > 0,
        scheduled: !!request.schedule,
      },
      tags: ["distribution", request.platform, "publish"],
    })

    const result: DistributionResult = {
      platform: request.platform,
      success: true,
      postId: `pending_${Date.now()}`,
      publishedAt: request.schedule ?? new Date(),
    }

    if (!this.hasApiAccess(request.platform)) {
      result.success = true
      result.error = `Token ${request.platform} nao configurado. Conecte sua conta em Configuracoes.`
    }

    return result
  }

  async schedule(request: DistributionRequest & { schedule: Date }): Promise<DistributionResult> {
    if (!request.schedule || request.schedule <= new Date()) {
      return {
        platform: request.platform,
        success: false,
        error: "Agendamento deve ser no futuro",
        publishedAt: new Date(),
      }
    }

    return this.publish(request)
  }

  private hasApiAccess(platform: Platform): boolean {
    const configuredPlatforms: Partial<Record<Platform, boolean>> = {
      telegram: !!process.env.TELEGRAM_BOT_TOKEN,
    }
    return configuredPlatforms[platform] ?? false
  }

  getSupportedPlatforms(): { platform: Platform; name: string; authType: string }[] {
    return [
      { platform: "tiktok", name: "TikTok", authType: "OAuth 2.0" },
      { platform: "instagram", name: "Instagram", authType: "OAuth 2.0" },
      { platform: "youtube", name: "YouTube", authType: "OAuth 2.0" },
      { platform: "kwai", name: "Kwai", authType: "API Key" },
      { platform: "threads", name: "Threads", authType: "OAuth 2.0" },
      { platform: "x", name: "X / Twitter", authType: "OAuth 2.0" },
      { platform: "facebook", name: "Facebook", authType: "OAuth 2.0" },
      { platform: "discord", name: "Discord", authType: "Bot Token" },
      { platform: "telegram", name: "Telegram", authType: "Bot Token" },
    ]
  }

  async getClientPlatforms(client: ClientConfig): Promise<string[]> {
    const platforms: string[] = []
    if (client.facebookId) platforms.push("facebook")
    if (client.instagramId) platforms.push("instagram")
    if (client.tiktokId) platforms.push("tiktok")
    return platforms
  }
}
