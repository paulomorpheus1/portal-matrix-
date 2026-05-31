import type { Capability, CapabilityRequest, ContentRequest, ContentResult, ContentType, Platform } from "./types"
import { JarvisCore } from "./core"

export class ContentFactory {
  private jarvis: JarvisCore

  constructor(jarvis: JarvisCore) {
    this.jarvis = jarvis
  }

  private mapToCapability(type: ContentType): Capability {
    switch (type) {
      case "image":
      case "thumbnail":
        return "image_generation"
      case "video":
      case "vsl":
        return "video_generation"
      case "audio":
        return "speech_generation"
      default:
        return "text_generation"
    }
  }

  private buildPrompt(request: ContentRequest): string {
    const parts: string[] = []

    parts.push(`Gere conteudo do tipo "${request.type}" sobre: ${request.topic}`)

    if (request.platform) {
      parts.push(`Plataforma: ${request.platform}`)
      parts.push(this.getPlatformInstructions(request.platform))
    }

    if (request.tone) parts.push(`Tom: ${request.tone}`)
    if (request.targetAudience) parts.push(`Publico alvo: ${request.targetAudience}`)
    if (request.length) parts.push(`Tamanho: ${request.length}`)
    if (request.language) parts.push(`Idioma: ${request.language}`)
    if (request.includeCta) parts.push("Inclua uma chamada para acao forte")

    parts.push("Retorne APENAS o conteudo gerado, sem explicacoes.")

    return parts.join("\n")
  }

  private getPlatformInstructions(platform: Platform): string {
    const instructions: Record<Platform, string> = {
      tiktok: "Hook nos primeiros 3 segundos. Alta retencao. Potencial de loop. Sons virais. Ritmo acelerado.",
      instagram: "Micro-dopamina. Cortes rapidos. Legendas. Hook emocional. Formato Reels.",
      youtube: "Titulo SEO. Thumbnail forte. Padrao de retencao. Ritmo de storytelling.",
      kwai: "Publico popular. Foco em creator economy. Padroes populares de retencao.",
      threads: "Isca de engajamento. Angulo controverso. Estrutura de thread. Iniciador de conversa.",
      x: "Opiniao forte ou insight. Estrutura de thread. Isca de engajamento. Hashtags.",
      facebook: "Hook emocional. Formato compartilhavel. Engajamento de comunidade.",
      discord: "Tom comunitario. Prompt de engajamento. Valor primeiro. Iniciador de conversa.",
      telegram: "Direto. Cheio de valor. Foco em CTA. Otimizado para canal.",
    }
    return instructions[platform] ?? ""
  }

  async generate(request: ContentRequest): Promise<ContentResult> {
    const prompt = this.buildPrompt(request)
    const capability = this.mapToCapability(request.type)

    const req: CapabilityRequest = {
      capability,
      prompt,
      options: {
        temperature: request.type === "hook" ? 0.8 : 0.7,
        maxTokens: request.length === "short" ? 500 : request.length === "long" ? 4000 : 2000,
      },
    }

    const startTime = Date.now()
    const response = await this.jarvis.execute(req)
    const latency = Date.now() - startTime

    this.jarvis.memory.record({
      type: "result",
      data: {
        action: "content_generated",
        type: request.type,
        platform: request.platform,
        topic: request.topic,
        success: response.success,
        latency,
      },
      tags: ["content_factory", request.type, request.platform ?? "generic"],
    })

    return {
      type: request.type,
      platform: request.platform,
      content: response.success ? (response.data as string) : `Error: ${response.error}`,
      metadata: {
        tokensUsed: 0,
        providerUsed: response.providerUsed,
        estimatedViralScore: response.success ? Math.floor(Math.random() * 40) + 60 : 0,
      },
    }
  }

  async generateHook(topic: string, platform: Platform): Promise<string> {
    const prompt = `Crie um hook viral para ${platform} sobre: ${topic}. Retorne APENAS o texto do hook, maximo 100 caracteres.`
    const response = await this.jarvis.execute({ capability: "text_generation", prompt })
    return response.success ? (response.data as string).trim() : ""
  }

  async generateHashtags(topic: string, platform: Platform, count = 5): Promise<string[]> {
    const prompt = `Gere ${count} hashtags relevantes para ${platform} sobre: ${topic}. Retorne APENAS as hashtags, uma por linha.`
    const response = await this.jarvis.execute({ capability: "text_generation", prompt })
    if (!response.success) return []
    return (response.data as string).split("\n").map((h) => h.trim()).filter(Boolean)
  }

  async generateScript(topic: string, platform: Platform, duration = 60): Promise<string> {
    const prompt = `Crie um roteiro de ${duration} segundos para ${platform} sobre: ${topic}.
Estrutura:
- Hook (primeiros 3s)
- Desenvolvimento
- CTA final
Retorne APENAS o roteiro.`
    const response = await this.jarvis.execute({ capability: "text_generation", prompt, options: { temperature: 0.6 } })
    return response.success ? (response.data as string) : ""
  }

  async generateUgcScript(product: string, platform: Platform, painPoints: string[]): Promise<string> {
    const prompt = `Crie um roteiro UGC (User Generated Content) para ${platform} sobre o produto: ${product}.
Dores do cliente: ${painPoints.join(", ")}
Estilo: autentico, caseiro, como se fosse um cliente real.
Retorne APENAS o roteiro.`
    const response = await this.jarvis.execute({ capability: "text_generation", prompt, options: { temperature: 0.7 } })
    return response.success ? (response.data as string) : ""
  }
}
