import type { GovernanceRule, GovernanceContext, CapabilityRequest } from "./types"

export class GovernanceLayer {
  private rules: GovernanceRule[] = []
  private auditLog: { ruleId: string; triggered: boolean; timestamp: number; request: string }[] = []
  private maxAuditSize = 1000

  constructor() {
    this.registerDefaultRules()
  }

  private registerDefaultRules(): void {
    this.addRule({
      id: "g001",
      name: "No architecture simplification",
      description: "Nunca simplificar arquitetura crítica",
      enabled: true,
      action: "block",
      condition: () => false,
    })

    this.addRule({
      id: "g002",
      name: "No stack change",
      description: "Nunca trocar stack sem autorização",
      enabled: true,
      action: "block",
      condition: () => false,
    })

    this.addRule({
      id: "g003",
      name: "No mocks",
      description: "Nunca criar mocks disfarçados de implementação real",
      enabled: true,
      action: "block",
      condition: () => false,
    })

    this.addRule({
      id: "g004",
      name: "Rate limit control",
      description: "Limitar requisições por minuto",
      enabled: true,
      action: "block",
      condition: (_req, ctx) => ctx.requestsThisMinute > 120,
    })

    this.addRule({
      id: "g005",
      name: "Credit check",
      description: "Bloquear se não tem créditos",
      enabled: true,
      action: "block",
      condition: (_req, ctx) => ctx.creditsRemaining <= 0,
    })

    this.addRule({
      id: "g006",
      name: "Security first",
      description: "Nunca expor secrets, keys ou tokens em outputs",
      enabled: true,
      action: "block",
      condition: (req) => {
        const dangerous = ["sk-", "api_key", "api-key", "secret", "token"]
        return dangerous.some((d) => req.prompt.toLowerCase().includes(d))
      },
    })

    this.addRule({
      id: "g007",
      name: "Privacy shield",
      description: "Dados de clientes nunca vazam entre tenants",
      enabled: true,
      action: "block",
      condition: (_req, ctx) => !ctx.userId || ctx.userId === "anonymous",
    })

    this.addRule({
      id: "g008",
      name: "Operation continuity",
      description: "Sistema deve continuar operando mesmo sem internet",
      enabled: true,
      action: "log",
      condition: (req) => req.capability === "automation" && !navigator.onLine,
    })
  }

  addRule(rule: GovernanceRule): void {
    this.rules.push(rule)
  }

  getRules(): GovernanceRule[] {
    return [...this.rules]
  }

  async evaluate(
    request: CapabilityRequest,
    context: GovernanceContext
  ): Promise<{ allowed: boolean; reason?: string }> {
    for (const rule of this.rules) {
      if (!rule.enabled) continue

      const triggered = await Promise.resolve(rule.condition(request, context))

      this.auditLog.push({
        ruleId: rule.id,
        triggered,
        timestamp: Date.now(),
        request: request.capability,
      })

      if (this.auditLog.length > this.maxAuditSize) {
        this.auditLog = this.auditLog.slice(-this.maxAuditSize)
      }

      if (triggered && rule.action === "block") {
        return {
          allowed: false,
          reason: `[${rule.id}] ${rule.name}: ${rule.description}`,
        }
      }

      if (triggered && rule.action === "warn") {
        return { allowed: true, reason: `Aviso [${rule.id}]: ${rule.name}` }
      }
    }

    return { allowed: true }
  }

  getAuditLog(options?: { ruleId?: string; limit?: number; since?: number }) {
    let filtered = this.auditLog

    if (options?.ruleId) {
      filtered = filtered.filter((e) => e.ruleId === options.ruleId)
    }
    if (options?.since) {
      filtered = filtered.filter((e) => e.timestamp >= options.since!)
    }

    return filtered.slice(-(options?.limit ?? 50))
  }

  getStats(): { totalRules: number; enabledRules: number; totalAudits: number; recentBlocks: number } {
    const recentBlocks = this.auditLog.filter(
      (e) => e.triggered && e.timestamp > Date.now() - 3600000
    ).length

    return {
      totalRules: this.rules.length,
      enabledRules: this.rules.filter((r) => r.enabled).length,
      totalAudits: this.auditLog.length,
      recentBlocks,
    }
  }
}
