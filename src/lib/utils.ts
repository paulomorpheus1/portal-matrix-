export function loadEnv(): {
  supabaseUrl: string
  supabaseAnonKey: string
  groqApiKey: string
  openrouterApiKey: string
  geminiApiKey: string
  huggingfaceApiKey: string
  telegramBotToken: string
  googleClientId: string
  googleClientSecret: string
} {
  return {
    supabaseUrl: import.meta.env.VITE_SUPABASE_URL ?? "",
    supabaseAnonKey: import.meta.env.VITE_SUPABASE_ANON_KEY ?? "",
    groqApiKey: import.meta.env.GROQ_API_KEY ?? "",
    openrouterApiKey: import.meta.env.OPENROUTER_API_KEY ?? "",
    geminiApiKey: import.meta.env.GEMINI_API_KEY ?? "",
    huggingfaceApiKey: import.meta.env.HUGGINGFACE_API_KEY ?? "",
    telegramBotToken: import.meta.env.TELEGRAM_BOT_TOKEN ?? "",
    googleClientId: import.meta.env.GOOGLE_CLIENT_ID ?? "",
    googleClientSecret: import.meta.env.GOOGLE_CLIENT_SECRET ?? "",
  }
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value)
}

export function formatDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date
  return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" })
}

export function generateId(): string {
  return `${Date.now()}_${Math.random().toString(36).slice(2, 9)}`
}

export function truncate(str: string, maxLen: number): string {
  if (str.length <= maxLen) return str
  return str.slice(0, maxLen - 3) + "..."
}
