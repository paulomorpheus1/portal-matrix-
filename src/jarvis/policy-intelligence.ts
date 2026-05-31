import type { PolicyPlatform, PolicyRule, ComplianceResult } from "./types"

export class PolicyIntelligence {
  private policies: PolicyRule[] = []

  constructor() {
    this.registerDefaultPolicies()
  }

  private registerDefaultPolicies(): void {
    this.policies = [
      { id: "tt001", platform: "tiktok", category: "content", description: "Proibido conteudo enganoso ou desinformacao", severity: "critical", action: "block", guideline: "Verificar fatos antes de publicar. Evitar alegacoes sem fonte." },
      { id: "tt002", platform: "tiktok", category: "monetization", description: "Elegibilidade para monetizacao exige 10k seguidores", severity: "high", action: "adapt", guideline: "Focar em crescimento organico antes de estrategias de monetizacao direta." },
      { id: "tt003", platform: "tiktok", category: "copyright", description: "Musica e conteudo devem ter direitos de uso", severity: "critical", action: "block", guideline: "Usar biblioteca de sons do TikTok. Evitar musicas protegidas." },
      { id: "ig001", platform: "instagram", category: "content", description: "Produtos milagrosos ou alegacoes de saude proibidas", severity: "critical", action: "block", guideline: "Nao prometer resultados especificos. Usar disclaimer de resultados variados." },
      { id: "ig002", platform: "instagram", category: "ai_disclosure", description: "Conteudo gerado por IA deve ser identificado", severity: "high", action: "adapt", guideline: "Adicionar label de IA. Nao remover metadados originais." },
      { id: "yt001", platform: "youtube", category: "monetization", description: "Conteudo reciclado nao e elegivel para monetizacao", severity: "high", action: "adapt", guideline: "Adicionar valor significativo. Mais de 30% de conteudo original." },
      { id: "yt002", platform: "youtube", category: "content", description: "Conteudo sensacionalista pode ser limitado", severity: "medium", action: "warn", guideline: "Thumbnails e titulos devem refletir o conteudo real." },
      { id: "kw001", platform: "kwai", category: "community", description: "Conteudo popular deve respeitar valores locais", severity: "medium", action: "warn", guideline: "Conhecer o publico local. Evitar temas polemicos desnecessarios." },
      { id: "th001", platform: "threads", category: "content", description: "Spam e engajamento artificial proibidos", severity: "critical", action: "block", guideline: "Conteudo autentico. Evitar repeticao excessiva." },
      { id: "x001", platform: "x", category: "content", description: "Discurso de odio e assedio proibidos", severity: "critical", action: "block", guideline: "Manter tom profissional. Evitar ataques pessoais." },
      { id: "fb001", platform: "facebook", category: "content", description: "Conteudo enganoso em anúncios proibido", severity: "critical", action: "block", guideline: "Revisar politicas de anuncios do Facebook. Evitar clickbait." },
    ]
  }

  getPolicies(platform?: PolicyPlatform): PolicyRule[] {
    if (platform) return this.policies.filter((p) => p.platform === platform)
    return this.policies
  }

  async checkCompliance(content: string, platform: PolicyPlatform): Promise<ComplianceResult> {
    const platformPolicies = this.policies.filter((p) => p.platform === platform)
    const issues: ComplianceResult["issues"] = []
    let compliant = true

    for (const rule of platformPolicies) {
      const contentLower = content.toLowerCase()

      switch (rule.category) {
        case "ai_disclosure":
          if (rule.action === "adapt" && !contentLower.includes("ia") && !contentLower.includes("ai") && !contentLower.includes("gerado")) {
            issues.push({ ruleId: rule.id, description: rule.description, severity: rule.severity, suggestion: rule.guideline })
            if (rule.severity === "critical") compliant = false
          }
          break
        case "copyright":
          if (rule.severity === "critical") {
            const musicRefs = ["musica", "música", "som", "audio", "trilha"]
            const hasMusic = musicRefs.some((m) => contentLower.includes(m))
            const hasLicense = contentLower.includes("livre") || contentLower.includes("direitos") || contentLower.includes("licenca")
            if (hasMusic && !hasLicense) {
              issues.push({ ruleId: rule.id, description: rule.description, severity: rule.severity, suggestion: rule.guideline })
              compliant = false
            }
          }
          break
        case "content":
          const triggers = ["milagroso", "garantido", "100%", "cura", "promessa", "infalivel"]
          const hasTrigger = triggers.some((t) => contentLower.includes(t))
          if (hasTrigger && rule.severity === "critical") {
            issues.push({ ruleId: rule.id, description: rule.description, severity: rule.severity, suggestion: rule.guideline })
            compliant = false
          }
          break
      }
    }

    const score = compliant ? 95 : Math.max(30, 70 - issues.length * 15)

    return { compliant, issues, score }
  }

  async adaptContent(content: string, platform: PolicyPlatform): Promise<string> {
    const check = await this.checkCompliance(content, platform)
    if (check.compliant) return content

    let adapted = content
    for (const issue of check.issues) {
      if (issue.severity === "critical") {
        adapted = `[ADAPTADO] ${adapted}\n\n---\nNota: ${issue.suggestion}`
      }
    }

    return adapted
  }

  getPlatformSummary(platform: PolicyPlatform): string {
    const platformPolicies = this.policies.filter((p) => p.platform === platform)
    const critical = platformPolicies.filter((p) => p.severity === "critical").length
    const high = platformPolicies.filter((p) => p.severity === "high").length
    return `${platformPolicies.length} regras (${critical} criticas, ${high} altas)`
  }
}
