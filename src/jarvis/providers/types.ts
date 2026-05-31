import type { AIProviderInterface } from "../types"

export interface ProviderConfig {
  apiKey?: string
  baseUrl?: string
  rateLimit?: number
  models?: string[]
}

export type ProviderFactory = (config: ProviderConfig) => AIProviderInterface
