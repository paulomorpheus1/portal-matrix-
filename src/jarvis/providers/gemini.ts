import type { AIProviderInterface, ProviderId } from "../types"
import type { ProviderConfig } from "./types"

export function createGeminiProvider(config: ProviderConfig): AIProviderInterface {
  return {
    id: "gemini" as ProviderId,
    name: "Gemini",
    capabilities: ["text_generation", "image_generation", "embeddings"],
    enabled: !!config.apiKey,
    priority: 3,
    costPerCall: 0,

    async generateText(prompt: string, options?: Record<string, unknown>): Promise<string> {
      if (!config.apiKey) throw new Error("Gemini API key not configured")

      const model = (options?.model as string) ?? "gemini-2.0-flash"
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${config.apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: options?.temperature ?? 0.7,
              maxOutputTokens: options?.maxTokens ?? 4096,
            },
          }),
        }
      )

      if (!response.ok) {
        const err = await response.text()
        throw new Error(`Gemini error ${response.status}: ${err}`)
      }

      const data = await response.json()
      return data.candidates?.[0]?.content?.parts?.[0]?.text ?? ""
    },

    async generateImage(prompt: string, options?: Record<string, unknown>): Promise<string> {
      if (!config.apiKey) throw new Error("Gemini API key not configured")

      const model = (options?.model as string) ?? "gemini-2.0-flash-exp-image-generation"
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${config.apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: options?.temperature ?? 0.4,
            },
          }),
        }
      )

      if (!response.ok) {
        const err = await response.text()
        throw new Error(`Gemini image error ${response.status}: ${err}`)
      }

      const data = await response.json()
      return data.candidates?.[0]?.content?.parts?.[0]?.text ?? ""
    },

    async embeddings(text: string): Promise<number[]> {
      if (!config.apiKey) throw new Error("Gemini API key not configured")

      const model = "text-embedding-004"
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:embedContent?key=${config.apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            model: `models/${model}`,
            content: { parts: [{ text }] },
          }),
        }
      )

      if (!response.ok) {
        const err = await response.text()
        throw new Error(`Gemini embeddings error ${response.status}: ${err}`)
      }

      const data = await response.json()
      return data.embedding?.values ?? []
    },

    async analyze(data: unknown, options?: Record<string, unknown>): Promise<string> {
      const prompt = typeof data === "string" ? data : JSON.stringify(data, null, 2)
      return this.generateText!(prompt, { ...options, temperature: 0.3 })
    },
  }
}
