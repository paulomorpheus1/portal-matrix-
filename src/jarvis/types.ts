export type Capability =
  | "text_generation"
  | "image_generation"
  | "video_generation"
  | "speech_generation"
  | "transcription"
  | "social_distribution"
  | "trend_analysis"
  | "analytics"
  | "monetization"
  | "automation"
  | "agents"
  | "memory"
  | "compliance"
  | "moderation"
  | "embeddings"

export type ProviderId =
  | "groq"
  | "openrouter"
  | "huggingface"
  | "pollinations"
  | "openai"
  | "claude"
  | "gemini"
  | "runway"
  | "elevenlabs"

export interface AIProviderInterface {
  id: ProviderId
  name: string
  capabilities: Capability[]
  enabled: boolean
  priority: number
  costPerCall: number
  generateText?(prompt: string, options?: Record<string, unknown>): Promise<string>
  generateImage?(prompt: string, options?: Record<string, unknown>): Promise<string>
  generateVideo?(prompt: string, options?: Record<string, unknown>): Promise<string>
  generateVoice?(text: string, options?: Record<string, unknown>): Promise<string>
  transcribe?(audio: string, options?: Record<string, unknown>): Promise<string>
  embeddings?(text: string, options?: Record<string, unknown>): Promise<number[]>
  analyze?(data: unknown, options?: Record<string, unknown>): Promise<string>
}

export interface CapabilityRequest {
  capability: Capability
  prompt: string
  options?: Record<string, unknown>
}

export interface CapabilityResponse {
  success: boolean
  data?: unknown
  providerUsed: ProviderId
  cost: number
  latencyMs: number
  error?: string
}

export interface GovernanceRule {
  id: string
  name: string
  description: string
  enabled: boolean
  action: "block" | "warn" | "log" | "override"
  condition: (request: CapabilityRequest, context: GovernanceContext) => boolean | Promise<boolean>
}

export interface GovernanceContext {
  userId: string
  tenantId: string
  userPlan: string
  creditsRemaining: number
  requestsThisMinute: number
  permissions: string[]
}

export interface MemoryEntry {
  id: string
  type: "decision" | "context" | "pattern" | "result"
  timestamp: number
  data: unknown
  tags: string[]
}

export type ContentType =
  | "text"
  | "image"
  | "video"
  | "audio"
  | "hook"
  | "cta"
  | "script"
  | "thumbnail"
  | "ugc"
  | "vsl"
  | "landing"
  | "email"
  | "caption"
  | "thread"

export type Platform =
  | "tiktok"
  | "instagram"
  | "youtube"
  | "kwai"
  | "threads"
  | "x"
  | "facebook"
  | "discord"
  | "telegram"

export interface ContentRequest {
  type: ContentType
  platform?: Platform
  topic: string
  tone?: string
  targetAudience?: string
  length?: "short" | "medium" | "long"
  includeCta?: boolean
  language?: string
}

export interface ContentResult {
  type: ContentType
  platform?: Platform
  content: string
  metadata: {
    hook?: string
    cta?: string
    hashtags?: string[]
    seoTitle?: string
    estimatedViralScore?: number
    tokensUsed: number
    providerUsed: string
  }
}

export interface ViralBlueprint {
  platform: Platform
  contentType: ContentType
  hookFormula: string
  retentionStrategy: string
  ctaStrategy: string
  optimalLength: string
  keyElements: string[]
  algorithmFactors: string[]
}

export interface ViralScore {
  overall: number
  hookStrength: number
  retentionPotential: number
  ctaEffectiveness: number
  monetizationPotential: number
  platformFit: number
  recommendations: string[]
}

export interface TrendSignal {
  id: string
  platform: Platform
  title: string
  description: string
  score: number
  category: "hashtag" | "sound" | "hook" | "creator" | "niche" | "format" | "challenge"
  source: string
  detectedAt: Date
  momentum: "rising" | "peaking" | "declining"
  relatedTopics: string[]
}

export interface TrendAnalysis {
  platform: Platform
  signals: TrendSignal[]
  topHashtags: string[]
  topHooks: string[]
  viralPatterns: string[]
  recommendedActions: string[]
  generatedAt: Date
}

export type EventType =
  | "daily_login"
  | "content_generated"
  | "content_published"
  | "viral_post"
  | "referral_sent"
  | "referral_converted"
  | "xp_milestone"
  | "achievement_unlocked"
  | "client_connected"
  | "campaign_started"
  | "sale_made"

export interface Achievement {
  id: string
  name: string
  description: string
  icon: string
  xpReward: number
  creditsReward: number
  condition: (stats: UserStats) => boolean
}

export interface UserStats {
  totalLogins: number
  totalContentGenerated: number
  totalContentPublished: number
  viralPosts: number
  totalReferrals: number
  convertedReferrals: number
  currentStreak: number
  totalClients?: number
  totalSales?: number
  totalRevenue?: number
}

export type PaymentPlan = "free" | "starter" | "pro" | "enterprise"

export interface PlanConfig {
  id: PaymentPlan
  name: string
  price: number
  creditsPerMonth: number
  features: string[]
  capabilities: string[]
}

export interface Transaction {
  id: string
  userId: string
  type: "credit_purchase" | "subscription" | "affiliate_payout" | "cashback" | "refund"
  amount: number
  credits: number
  status: "pending" | "completed" | "failed" | "refunded"
  infinitePayId?: string
  description: string
  createdAt: Date
}

export interface Subscription {
  userId: string
  plan: PaymentPlan
  status: "active" | "trial" | "cancelled" | "overdue"
  currentPeriodStart: Date
  currentPeriodEnd: Date
  cancelAtPeriodEnd: boolean
}

export interface AffiliateConfig {
  userId: string
  referralCode: string
  referralLink: string
  commissionPct: number
  totalEarnings: number
  totalReferred: number
  convertedReferrals: number
  status: "active" | "suspended"
}

export interface Referral {
  id: string
  referrerId: string
  referredName: string
  referredEmail: string
  status: "pending" | "converted" | "expired"
  commissionPct: number
  potentialEarnings: number
  earned: number
  createdAt: Date
  convertedAt?: Date
}

export interface DiscordBotConfig {
  token?: string
  guildId?: string
  enabled: boolean
}

export interface DiscordCommand {
  name: string
  description: string
  handler: "generate" | "trends" | "rank" | "status" | "help"
}

export interface DiscordFeed {
  channelId: string
  channelName: string
  feedType: "viral_alerts" | "rankings" | "affiliate_updates" | "community_feed" | "ai_support"
  enabled: boolean
}

export type PolicyPlatform = "tiktok" | "instagram" | "youtube" | "kwai" | "threads" | "x" | "facebook"

export interface PolicyRule {
  id: string
  platform: PolicyPlatform
  category: "content" | "monetization" | "copyright" | "ai_disclosure" | "community"
  description: string
  severity: "critical" | "high" | "medium" | "low"
  action: "block" | "adapt" | "warn" | "info"
  guideline: string
}

export interface ComplianceResult {
  compliant: boolean
  issues: { ruleId: string; description: string; severity: string; suggestion: string }[]
  score: number
  adaptedContent?: string
}

export interface ClientConfig {
  id: string
  name: string
  email: string
  businessName: string
  niche: string
  facebookId?: string
  instagramId?: string
  tiktokId?: string
  googleId?: string
  connectedAt: Date
  plan: PaymentPlan
  creditsRemaining: number
  status: "active" | "paused" | "cancelled"
}

export interface PipelineResult {
  stage: string
  success: boolean
  data?: unknown
  error?: string
  durationMs: number
}

export interface EnvConfig {
  supabaseUrl: string
  supabaseAnonKey: string
  groqApiKey: string
  openrouterApiKey: string
  geminiApiKey: string
  huggingfaceApiKey: string
  telegramBotToken: string
  googleClientId: string
  googleClientSecret: string
}
