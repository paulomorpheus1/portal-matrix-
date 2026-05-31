import type { Platform, ContentType } from "./types"
import type { ViralBlueprint, ViralScore } from "./types"
import { JarvisCore } from "./core"

export class ViralEngine {
  private jarvis: JarvisCore

  private platformBlueprints: Record<Platform, ViralBlueprint> = {
    tiktok: {
      platform: "tiktok",
      contentType: "video",
      hookFormula: "Primeiros 3 segundos: provocacao ou pergunta ou curiosity gap",
      retentionStrategy: "Pattern interrupt a cada 5s. Potencial de loop. Cortes rapidos.",
      ctaStrategy: "CTA sutil. Isca de comentario. Gatilho de visita ao perfil.",
      optimalLength: "15-60 segundos",
      keyElements: ["hook", "retencao", "loop", "som", "legenda"],
      algorithmFactors: ["taxa_completude", "re_exibicoes", "compartilhamentos", "comentarios", "uso_som"],
    },
    instagram: {
      platform: "instagram",
      contentType: "video",
      hookFormula: "Gatilho emocional ou hit de micro-dopamina",
      retentionStrategy: "Cortes rapidos. Textos sobrepostos. Profundidade na legenda.",
      ctaStrategy: "Orientado a salvar e compartilhar. Link na bio.",
      optimalLength: "7-30 segundos",
      keyElements: ["hook", "legendas", "visuais", "som", "trend"],
      algorithmFactors: ["salvamentos", "compartilhamentos", "taxa_completude", "velocidade_engajamento"],
    },
    youtube: {
      platform: "youtube",
      contentType: "video",
      hookFormula: "Grande promessa ou curiosity gap nos primeiros 30s",
      retentionStrategy: "Arco de storytelling. Pattern interrupts a cada 2-3 min.",
      ctaStrategy: "Inscreva-se + CTA no final do video. Cards e end screen.",
      optimalLength: "8-15 minutos",
      keyElements: ["thumbnail", "titulo", "hook", "ritmo", "seo"],
      algorithmFactors: ["ctr", "retencao", "tempo_sessao", "engajamento"],
    },
    kwai: {
      platform: "kwai",
      contentType: "video",
      hookFormula: "Apelo popular. Inicio relacional.",
      retentionStrategy: "Narrativa simples. Retorno claro.",
      ctaStrategy: "Gatilho de seguir. Prompt de comentario.",
      optimalLength: "15-45 segundos",
      keyElements: ["hook", "simplicidade", "relatabilidade", "som"],
      algorithmFactors: ["completude", "engajamento", "compartilhamentos"],
    },
    threads: {
      platform: "threads",
      contentType: "text",
      hookFormula: "Opiniao controversa ou quente",
      retentionStrategy: "Estrutura de thread. Cliffhanger entre posts.",
      ctaStrategy: "Isca de resposta. Gatilho de repost.",
      optimalLength: "3-10 posts por thread",
      keyElements: ["hook", "estrutura", "isca_engajamento", "personalidade"],
      algorithmFactors: ["respostas", "reposts", "taxa_engajamento"],
    },
    x: {
      platform: "x",
      contentType: "text",
      hookFormula: "Opiniao forte ou insight valioso",
      retentionStrategy: "Thread ou enquete. Isca de quote.",
      ctaStrategy: "Isca de engajamento. Link na bio.",
      optimalLength: "1-5 tweets por thread",
      keyElements: ["hook", "valor", "personalidade", "hashtags"],
      algorithmFactors: ["engajamento", "reposts", "respostas", "visitas_perfil"],
    },
    facebook: {
      platform: "facebook",
      contentType: "video",
      hookFormula: "Hook emocional. Premissa compartilhavel.",
      retentionStrategy: "Storytelling. Retorno emocional.",
      ctaStrategy: "Gatilho de compartilhar. Prompt de comentario.",
      optimalLength: "30-120 segundos",
      keyElements: ["hook", "emocao", "compartilhabilidade", "legenda"],
      algorithmFactors: ["compartilhamentos", "engajamento", "completude"],
    },
    discord: {
      platform: "discord",
      contentType: "text",
      hookFormula: "Proposta de valor ou prompt comunitario",
      retentionStrategy: "Loop de engajamento. Isca de reacao.",
      ctaStrategy: "Resposta em thread. Gatilho de reacao.",
      optimalLength: "1-3 paragrafos",
      keyElements: ["valor", "engajamento", "comunidade"],
      algorithmFactors: ["respostas", "reacoes", "atividade_thread"],
    },
    telegram: {
      platform: "telegram",
      contentType: "text",
      hookFormula: "Headline de valor direto",
      retentionStrategy: "Topicos. Estrutura clara.",
      ctaStrategy: "Clique no link. Compartilhar canal.",
      optimalLength: "1-5 paragrafos",
      keyElements: ["valor", "headline", "estrutura", "cta"],
      algorithmFactors: ["visualizacoes", "taxa_encaminhamento", "engajamento"],
    },
  }

  constructor(jarvis: JarvisCore) {
    this.jarvis = jarvis
  }

  getBlueprint(platform: Platform): ViralBlueprint {
    return this.platformBlueprints[platform]
  }

  getAllBlueprints(): Record<Platform, ViralBlueprint> {
    return { ...this.platformBlueprints }
  }

  async analyzeContent(content: string, platform: Platform): Promise<ViralScore> {
    const prompt = `Analise este conteudo para potencial viral no ${platform}.
Retorne um JSON com scores 0-100 para:
- hookStrength
- retentionPotential
- ctaEffectiveness
- monetizationPotential
- platformFit
- overall
E 3 recomendacoes.

Conteudo: "${content.slice(0, 1500)}"

Retorne APENAS o JSON.`

    const response = await this.jarvis.execute({
      capability: "text_generation",
      prompt,
      options: { temperature: 0.3, maxTokens: 1000 },
    })

    const defaultScore = (): ViralScore => ({
      overall: 70,
      hookStrength: 65,
      retentionPotential: 70,
      ctaEffectiveness: 60,
      monetizationPotential: 55,
      platformFit: 75,
      recommendations: ["Adicione um hook mais forte", "Otimize para o formato da plataforma", "Inclua CTA claro"],
    })

    if (response.success && typeof response.data === "string") {
      try {
        const parsed = JSON.parse(response.data)
        return {
          overall: parsed.overall ?? 70,
          hookStrength: parsed.hookStrength ?? 65,
          retentionPotential: parsed.retentionPotential ?? 70,
          ctaEffectiveness: parsed.ctaEffectiveness ?? 60,
          monetizationPotential: parsed.monetizationPotential ?? 55,
          platformFit: parsed.platformFit ?? 75,
          recommendations: parsed.recommendations ?? defaultScore().recommendations,
        }
      } catch {
        return defaultScore()
      }
    }

    return defaultScore()
  }

  async generateBlueprint(platform: Platform, topic: string, goal: string): Promise<{
    platform: Platform
    topic: string
    goal: string
    hook: string
    structure: string[]
    cta: string
    optimalTime: string
    predictedViralScore: number
  }> {
    const bp = this.platformBlueprints[platform]
    const prompt = `Crie um blueprint de conteudo viral para ${platform} sobre "${topic}" com objetivo: ${goal}.
Use esta formula da plataforma:
- Hook: ${bp.hookFormula}
- Retencao: ${bp.retentionStrategy}
- CTA: ${bp.ctaStrategy}
Retorne JSON com: hook, structure (array de passos), cta, optimalTime, predictedViralScore.

Retorne APENAS o JSON.`

    const response = await this.jarvis.execute({
      capability: "text_generation",
      prompt,
      options: { temperature: 0.5, maxTokens: 1500 },
    })

    this.jarvis.memory.record({
      type: "decision",
      data: { action: "blueprint_generated", platform, topic, goal },
      tags: ["viral_engine", "blueprint", platform],
    })

    if (response.success && typeof response.data === "string") {
      try {
        return JSON.parse(response.data)
      } catch {
        return { platform, topic, goal, hook: "Erro ao gerar hook", structure: [], cta: "", optimalTime: "desconhecido", predictedViralScore: 0 }
      }
    }

    return { platform, topic, goal, hook: "Provider indisponivel", structure: [], cta: "", optimalTime: "desconhecido", predictedViralScore: 0 }
  }

  getPlatformsWithBlueprints(): Platform[] {
    return Object.keys(this.platformBlueprints) as Platform[]
  }
}
