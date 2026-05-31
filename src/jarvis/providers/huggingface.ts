import type { AIProviderInterface, ProviderId } from "../types"
import type { ProviderConfig } from "./types"

export function createHuggingFaceProvider(config: ProviderConfig): AIProviderInterface {
  return {
    id: "huggingface" as ProviderId,
    name: "HuggingFace",
    capabilities: ["text_generation", "image_generation"],
    enabled: !!config.apiKey,
    priority: 4,
    costPerCall: 0,

    async generateText(prompt: string, options?: Record<string, unknown>): Promise<string> {
      if (!config.apiKey) throw new Error("HuggingFace API key not configured")

      const model = (options?.model as string) ?? "mistralai/Mistral-7B-Instruct-v0.3"
      const response = await fetch(
        `https://api-inference.huggingface.co/models/${model}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${config.apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            inputs: prompt,
            parameters: {
              temperature: options?.temperature ?? 0.7,
              max_new_tokens: options?.maxTokens ?? 1024,
            },
          }),
        }
      )

      if (!response.ok) {
        const err = await response.text()
        throw new Error(`HuggingFace error ${response.status}: ${err}`)
      }

      const data = await response.json()
      if (Array.isArray(data)) {
        return data.map((d: { generated_text: string }) => d.generated_text).join("\n")
      }
      return data.generated_text ?? JSON.stringify(data)
    },

    async generateImage(prompt: string, options?: Record<string, unknown>): Promise<string> {
      if (!config.apiKey) throw new Error("HuggingFace API key not configured")

      const model = (options?.model as string) ?? "stabilityai/stable-diffusion-xl-base-1.0"
      const response = await fetch(
        `https://api-inference.huggingface.co/models/${model}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${config.apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ inputs: prompt }),
        }
      )

      if (!response.ok) {
        const err = await response.text()
        throw new Error(`HuggingFace image error ${response.status}: ${err}`)
      }

      const buffer = await response.arrayBuffer()
      const base64 = Buffer.from(buffer).toString("base64")
      return `data:image/png;base64,${base64}`
    },

    async analyze(data: unknown, options?: Record<string, unknown>): Promise<string> {
      const prompt = typeof data === "string" ? data : JSON.stringify(data, null, 2)
      return this.generateText!(prompt, { ...options, temperature: 0.3 })
    },
  }
}
