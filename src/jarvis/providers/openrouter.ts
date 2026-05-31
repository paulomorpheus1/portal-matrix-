import type { AIProviderInterface, ProviderId } from "../types"
import type { ProviderConfig } from "./types"

export function createOpenRouterProvider(config: ProviderConfig): AIProviderInterface {
  return {
    id: "openrouter" as ProviderId,
    name: "OpenRouter",
    capabilities: ["text_generation", "image_generation", "embeddings"],
    enabled: !!config.apiKey,
    priority: 2,
    costPerCall: 0.001,

    async generateText(prompt: string, options?: Record<string, unknown>): Promise<string> {
      if (!config.apiKey) throw new Error("OpenRouter API key not configured")

      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${config.apiKey}`,
          "HTTP-Referer": "https://agenciaportalmatrix.com",
          "X-Title": "Agencia Portal Matrix",
        },
        body: JSON.stringify({
          model: (options?.model as string) ?? "google/gemini-2.0-flash-lite-preview-02-05:free",
          messages: [{ role: "user", content: prompt }],
          temperature: options?.temperature ?? 0.7,
          max_tokens: options?.maxTokens ?? 4096,
        }),
      })

      if (!response.ok) {
        const err = await response.text()
        throw new Error(`OpenRouter error ${response.status}: ${err}`)
      }

      const data = await response.json()
      return data.choices?.[0]?.message?.content ?? ""
    },

    async generateImage(prompt: string, options?: Record<string, unknown>): Promise<string> {
      if (!config.apiKey) throw new Error("OpenRouter API key not configured")

      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${config.apiKey}`,
        },
        body: JSON.stringify({
          model: (options?.model as string) ?? "openai/dall-e-3",
          messages: [{ role: "user", content: prompt }],
        }),
      })

      if (!response.ok) {
        const err = await response.text()
        throw new Error(`OpenRouter image error ${response.status}: ${err}`)
      }

      const data = await response.json()
      return data.choices?.[0]?.message?.content ?? ""
    },

    async embeddings(text: string): Promise<number[]> {
      if (!config.apiKey) throw new Error("OpenRouter API key not configured")

      const response = await fetch("https://openrouter.ai/api/v1/embeddings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${config.apiKey}`,
        },
        body: JSON.stringify({
          model: "openai/text-embedding-3-small",
          input: text,
        }),
      })

      if (!response.ok) {
        const err = await response.text()
        throw new Error(`OpenRouter embeddings error ${response.status}: ${err}`)
      }

      const data = await response.json()
      return data.data?.[0]?.embedding ?? []
    },

    async analyze(data: unknown, options?: Record<string, unknown>): Promise<string> {
      const prompt = typeof data === "string" ? data : JSON.stringify(data, null, 2)
      return this.generateText!(prompt, { ...options, temperature: 0.3 })
    },
  }
}
