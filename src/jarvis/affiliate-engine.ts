import type { AffiliateConfig, Referral } from "./types"

export class AffiliateEngine {
  private affiliates: Map<string, AffiliateConfig> = new Map()
  private referrals: Referral[] = []

  private commissionTiers = [
    { minReferrals: 0, commissionPct: 10 },
    { minReferrals: 5, commissionPct: 15 },
    { minReferrals: 20, commissionPct: 20 },
    { minReferrals: 50, commissionPct: 25 },
    { minReferrals: 100, commissionPct: 30 },
  ]

  generateReferralCode(userId: string): string {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
    const code = Array.from({ length: 8 }, () => chars[Math.floor(Math.random() * chars.length)]).join("")
    const codeWithPrefix = `PMV${code}`

    this.affiliates.set(userId, {
      userId,
      referralCode: codeWithPrefix,
      referralLink: `https://agenciaportalmatrix.com/ref/${codeWithPrefix}`,
      commissionPct: 10,
      totalEarnings: 0,
      totalReferred: 0,
      convertedReferrals: 0,
      status: "active",
    })

    return codeWithPrefix
  }

  getAffiliate(userId: string): AffiliateConfig | undefined {
    return this.affiliates.get(userId)
  }

  async registerReferral(referrerCode: string, referredName: string, referredEmail: string): Promise<Referral | null> {
    const affiliate = Array.from(this.affiliates.values()).find((a) => a.referralCode === referrerCode)
    if (!affiliate) return null

    const commission = this.getCommissionTier(affiliate.convertedReferrals)
    const referral: Referral = {
      id: `ref_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      referrerId: affiliate.userId,
      referredName,
      referredEmail,
      status: "pending",
      commissionPct: commission,
      potentialEarnings: 0,
      earned: 0,
      createdAt: new Date(),
    }

    this.referrals.push(referral)
    affiliate.totalReferred++

    return referral
  }

  async convertReferral(referralId: string, initialPurchaseAmount: number): Promise<boolean> {
    const referral = this.referrals.find((r) => r.id === referralId)
    if (!referral || referral.status !== "pending") return false

    const earnings = initialPurchaseAmount * (referral.commissionPct / 100)
    referral.status = "converted"
    referral.earned = earnings
    referral.convertedAt = new Date()

    const affiliate = this.affiliates.get(referral.referrerId)
    if (affiliate) {
      affiliate.convertedReferrals++
      affiliate.totalEarnings += earnings
      affiliate.commissionPct = this.getCommissionTier(affiliate.convertedReferrals)
    }

    return true
  }

  private getCommissionTier(convertedCount: number): number {
    let tier = this.commissionTiers[0]
    for (const t of this.commissionTiers) {
      if (convertedCount >= t.minReferrals) tier = t
    }
    return tier.commissionPct
  }

  getReferrals(userId: string): Referral[] {
    return this.referrals.filter((r) => r.referrerId === userId)
  }

  getLeaderboard(limit = 10): { userId: string; totalEarnings: number; convertedReferrals: number; referralCode: string }[] {
    return Array.from(this.affiliates.values())
      .sort((a, b) => b.totalEarnings - a.totalEarnings)
      .slice(0, limit)
      .map((a) => ({
        userId: a.userId,
        totalEarnings: a.totalEarnings,
        convertedReferrals: a.convertedReferrals,
        referralCode: a.referralCode,
      }))
  }

  getCommissionTiers(): { minReferrals: number; commissionPct: number }[] {
    return this.commissionTiers
  }

  getStats(): { totalAffiliates: number; totalReferrals: number; convertedReferrals: number; totalPayouts: number } {
    return {
      totalAffiliates: this.affiliates.size,
      totalReferrals: this.referrals.length,
      convertedReferrals: this.referrals.filter((r) => r.status === "converted").length,
      totalPayouts: this.referrals.reduce((sum, r) => sum + r.earned, 0),
    }
  }
}
