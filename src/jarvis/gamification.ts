import type { EventType, Achievement, UserStats } from "./types"

export class GamificationEngine {
  private achievements: Achievement[] = []

  constructor() {
    this.registerDefaultAchievements()
  }

  private registerDefaultAchievements(): void {
    this.achievements = [
      {
        id: "first_content", name: "Primeiro Conteudo", description: "Gerou seu primeiro conteudo", icon: "🎯",
        xpReward: 50, creditsReward: 10, condition: (s) => s.totalContentGenerated >= 1,
      },
      {
        id: "content_creator", name: "Criador de Conteudo", description: "Gerou 100 conteudos", icon: "✍️",
        xpReward: 500, creditsReward: 100, condition: (s) => s.totalContentGenerated >= 100,
      },
      {
        id: "viral_storm", name: "Tempestade Viral", description: "Teve 10 posts virais", icon: "⚡",
        xpReward: 1000, creditsReward: 200, condition: (s) => s.viralPosts >= 10,
      },
      {
        id: "social_butterfly", name: "Borboleta Social", description: "Publicou em todas as plataformas", icon: "🦋",
        xpReward: 200, creditsReward: 50, condition: (s) => s.totalContentPublished >= 50,
      },
      {
        id: "referral_master", name: "Mestre de Indicacoes", description: "Indicou 10 amigos", icon: "👥",
        xpReward: 1000, creditsReward: 500, condition: (s) => s.convertedReferrals >= 10,
      },
      {
        id: "streak_7", name: "Uma Semana", description: "Manteve streak de 7 dias", icon: "🔥",
        xpReward: 300, creditsReward: 100, condition: (s) => s.currentStreak >= 7,
      },
      {
        id: "streak_30", name: "Mes de Fogo", description: "Manteve streak de 30 dias", icon: "💎",
        xpReward: 2000, creditsReward: 500, condition: (s) => s.currentStreak >= 30,
      },
      {
        id: "first_client", name: "Primeiro Cliente", description: "Fechou seu primeiro cliente na agencia", icon: "🤝",
        xpReward: 500, creditsReward: 200, condition: (s) => (s.totalClients ?? 0) >= 1,
      },
      {
        id: "first_sale", name: "Primeira Venda", description: "Primeira venda realizada", icon: "💰",
        xpReward: 1000, creditsReward: 300, condition: (s) => (s.totalSales ?? 0) >= 1,
      },
      {
        id: "agency_growth", name: "Crescimento da Agencia", description: "Ultrapassou R$10k em receita", icon: "🚀",
        xpReward: 5000, creditsReward: 1000, condition: (s) => (s.totalRevenue ?? 0) >= 10000,
      },
    ]
  }

  getAchievements(): Achievement[] {
    return this.achievements
  }

  checkAchievements(stats: UserStats): Achievement[] {
    const unlocked: Achievement[] = []
    for (const achievement of this.achievements) {
      if (achievement.condition(stats)) {
        unlocked.push(achievement)
      }
    }
    return unlocked
  }

  calculateXpForEvent(event: EventType): number {
    const rewards: Record<EventType, number> = {
      daily_login: 10,
      content_generated: 25,
      content_published: 50,
      viral_post: 200,
      referral_sent: 30,
      referral_converted: 500,
      xp_milestone: 100,
      achievement_unlocked: 100,
      client_connected: 100,
      campaign_started: 150,
      sale_made: 300,
    }
    return rewards[event] ?? 10
  }

  calculateCreditsForEvent(event: EventType): number {
    const rewards: Record<EventType, number> = {
      daily_login: 5,
      content_generated: 2,
      content_published: 5,
      viral_post: 50,
      referral_sent: 10,
      referral_converted: 200,
      xp_milestone: 0,
      achievement_unlocked: 50,
      client_connected: 20,
      campaign_started: 30,
      sale_made: 100,
    }
    return rewards[event] ?? 0
  }

  getLevel(xp: number): { level: number; xpForNext: number; progress: number } {
    const level = Math.floor(Math.sqrt(xp / 100)) + 1
    const currentLevelXp = 100 * (level - 1) ** 2
    const nextLevelXp = 100 * level ** 2
    const progress = nextLevelXp > currentLevelXp ? (xp - currentLevelXp) / (nextLevelXp - currentLevelXp) : 1
    return { level, xpForNext: nextLevelXp - xp, progress: Math.min(progress, 1) }
  }
}
