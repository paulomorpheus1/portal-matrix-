import type { PaymentPlan, PlanConfig, Transaction, Subscription } from "./types"

export class InfinitePayCore {
  private plans: PlanConfig[] = [
    {
      id: "free", name: "Free", price: 0, creditsPerMonth: 100,
      features: ["100 creditos/mes", "1 provider IA", "Conteudo basico"],
      capabilities: ["text_generation"],
    },
    {
      id: "starter", name: "Starter", price: 29.90, creditsPerMonth: 1000,
      features: ["1.000 creditos/mes", "3 providers IA", "Conteudo + Imagens", "Agendamento basico"],
      capabilities: ["text_generation", "image_generation"],
    },
    {
      id: "pro", name: "Professional", price: 97.90, creditsPerMonth: 5000,
      features: ["5.000 creditos/mes", "Todos providers IA", "Conteudo + Imagem + Video", "Distribuicao automatica", "Trend Radar", "Matrix Pipeline completo"],
      capabilities: ["text_generation", "image_generation", "video_generation", "social_distribution", "trend_analysis"],
    },
    {
      id: "enterprise", name: "Enterprise", price: 297.90, creditsPerMonth: 25000,
      features: ["25.000 creditos/mes", "Todos providers prioritarios", "Todos os modulos", "White label", "Suporte prioritario", "API dedicada", "Gestao de multiplos clientes"],
      capabilities: ["text_generation", "image_generation", "video_generation", "speech_generation", "social_distribution", "trend_analysis", "analytics", "monetization", "automation"],
    },
  ]

  private transactions: Transaction[] = []
  private subscriptions: Map<string, Subscription> = new Map()

  getPlans(): PlanConfig[] {
    return this.plans
  }

  getPlan(id: PaymentPlan): PlanConfig | undefined {
    return this.plans.find((p) => p.id === id)
  }

  async createCheckout(userId: string, plan: PaymentPlan): Promise<{ checkoutUrl: string; transactionId: string }> {
    const planConfig = this.getPlan(plan)
    if (!planConfig) throw new Error("Plano invalido")

    const transaction: Transaction = {
      id: `tx_${Date.now()}`,
      userId,
      type: "subscription",
      amount: planConfig.price,
      credits: planConfig.creditsPerMonth,
      status: "pending",
      description: `Assinatura ${planConfig.name}`,
      createdAt: new Date(),
    }

    this.transactions.push(transaction)

    return {
      checkoutUrl: `https://infinitepay.app/checkout/${transaction.id}`,
      transactionId: transaction.id,
    }
  }

  async processWebhook(webhookData: { transactionId: string; status: string; infinitePayId: string }): Promise<boolean> {
    const tx = this.transactions.find((t) => t.id === webhookData.transactionId)
    if (!tx) return false

    tx.status = webhookData.status as Transaction["status"]
    tx.infinitePayId = webhookData.infinitePayId

    if (webhookData.status === "completed") {
      const currentSub = this.subscriptions.get(tx.userId)
      this.subscriptions.set(tx.userId, {
        userId: tx.userId,
        plan: currentSub?.plan ?? "starter",
        status: "active",
        currentPeriodStart: new Date(),
        currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        cancelAtPeriodEnd: false,
      })
    }

    return true
  }

  getSubscription(userId: string): Subscription | undefined {
    return this.subscriptions.get(userId)
  }

  getCapabilitiesForPlan(plan: PaymentPlan): string[] {
    const planConfig = this.getPlan(plan)
    return planConfig?.capabilities ?? []
  }

  getTransactions(userId: string): Transaction[] {
    return this.transactions.filter((t) => t.userId === userId)
  }

  async calculateCreditsUsed(userId: string): Promise<number> {
    return this.transactions
      .filter((t) => t.userId === userId && t.type === "credit_purchase" && t.status === "completed")
      .reduce((sum, t) => sum + t.credits, 0)
  }

  getSubscriptionStats(): { activeSubscriptions: number; totalRevenue: number; freeUsers: number; paidUsers: number } {
    const active = Array.from(this.subscriptions.values()).filter((s) => s.status === "active")
    const completedTx = this.transactions.filter((t) => t.status === "completed")

    return {
      activeSubscriptions: active.length,
      totalRevenue: completedTx.reduce((sum, t) => sum + t.amount, 0),
      freeUsers: Array.from(this.subscriptions.values()).filter((s) => s.plan === "free").length,
      paidUsers: active.filter((s) => s.plan !== "free").length,
    }
  }
}
