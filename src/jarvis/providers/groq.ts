import type { AIProviderInterface, ProviderId } from "../types"
import type { ProviderConfig } from "./types"

export function createGroqProvider(config: ProviderConfig): AIProviderInterface {
  return {
    id: "groq" as ProviderId,
    name: "Groq",
    capabilities: ["text_generation", "transcription"],
    enabled: !!config.apiKey,
    priority: 1,
    costPerCall: 0,

    async generateText(prompt: string, options?: Record<string, unknown>): Promise<string> {
      if (!config.apiKey) throw new Error("Groq API key not configured")

      const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${config.apiKey}`,
        },
        body: JSON.stringify({
          model: (options?.model as string) ?? "llama-3.3-70b-versatile",
          messages: [{ role: "user", content: prompt }],
          temperature: options?.temperature ?? 0.7,
          max_tokens: options?.maxTokens ?? 4096,
        }),
      })

      if (!response.ok) {
        const err = await response.text()
        throw new Error(`Groq error ${response.status}: ${err}`)
      }

      const data = await response.json()
      return data.choices?.[0]?.message?.content ?? ""
    },

    async transcribe(audio: string, options?: Record<string, unknown>): Promise<string> {
      if (!config.apiKey) throw new Error("Groq API key not configured")

      const form = new FormData()
      form.append("file", audio)
      form.append("model", (options?.model as string) ?? "whisper-large-v3")

      const response = await fetch("https://api.groq.com/openai/v1/audio/transcriptions", {
        method: "POST",
        headers: { Authorization: `Bearer ${config.apiKey}` },
        body: form,
      })

      if (!response.ok) {
        const err = await response.text()
        throw new Error(`Groq transcription error ${response.status}: ${err}`)
      }

      const data = await response.json()
      return data.text ?? ""
    },

    async analyze(data: unknown, options?: Record<string, unknown>): Promise<string> {
      const prompt = typeof data === "string" ? data : JSON.stringify(data, null, 2)
      return this.generateText!(prompt, { ...options, temperature: 0.3 })
    },
  }
}
