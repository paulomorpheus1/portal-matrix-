import type { DiscordBotConfig, DiscordCommand, DiscordFeed } from "./types"

export class DiscordNeuralLayer {
  private config: DiscordBotConfig = { enabled: false }
  private feeds: DiscordFeed[] = []

  private commands: DiscordCommand[] = [
    { name: "gerar", description: "Gerar conteudo viral", handler: "generate" },
    { name: "trends", description: "Ver tendencias atuais", handler: "trends" },
    { name: "rank", description: "Ranking de afiliados", handler: "rank" },
    { name: "status", description: "Status do Jarvis", handler: "status" },
    { name: "ajuda", description: "Listar comandos", handler: "help" },
  ]

  configure(config: DiscordBotConfig): void {
    this.config = config
  }

  isEnabled(): boolean {
    return this.config.enabled && !!this.config.token
  }

  getConfig(): DiscordBotConfig {
    return { ...this.config }
  }

  getCommands(): DiscordCommand[] {
    return [...this.commands]
  }

  addFeed(feed: DiscordFeed): void {
    this.feeds.push(feed)
  }

  removeFeed(channelId: string): void {
    this.feeds = this.feeds.filter((f) => f.channelId !== channelId)
  }

  getFeeds(): DiscordFeed[] {
    return [...this.feeds]
  }

  getDefaultFeeds(): { feedType: DiscordFeed["feedType"]; description: string }[] {
    return [
      { feedType: "viral_alerts", description: "Alertas de conteudo viral em tempo real" },
      { feedType: "rankings", description: "Ranking semanal de afiliados e criadores" },
      { feedType: "affiliate_updates", description: "Notificacoes de comissoes e conversoes" },
      { feedType: "community_feed", description: "Feed da comunidade com conteudos em alta" },
      { feedType: "ai_support", description: "Suporte via IA para duvidas dos usuarios" },
    ]
  }

  async handleCommand(command: string, args: string[], userId: string): Promise<string> {
    const cmd = this.commands.find((c) => c.name === command.toLowerCase())
    if (!cmd) return `Comando nao encontrado. Use \`/ajuda\` para ver os comandos disponiveis.`

    switch (cmd.handler) {
      case "help":
        return this.commands.map((c) => `**/${c.name}** — ${c.description}`).join("\n")
      case "status":
        return "**Jarvis Status:** 🟢 Online\nProviders: 4 configurados\nGovernanca: 8 regras ativas\nModulos: 9 disponiveis\nAgencia: Portal Matrix"
      case "generate":
        return "**Gerar Conteudo:**\nUse: `/gerar <tipo> <tema>`\nTipos: texto, imagem, hook, roteiro, legenda, ugc"
      case "trends":
        return "**Trend Radar:**\nMonitorando: TikTok, Instagram, YouTube, Kwai, Threads, X\nUse `/trends <plataforma>` para ver tendencias"
      case "rank":
        return "**Ranking de Afiliados:**\nComissoes: 10% a 30% conforme nivel\nUse `/rank full` para ver o ranking completo"
      default:
        return "Comando em desenvolvimento."
    }
  }

  getSyncCapabilities(): string[] {
    return [
      "Sincronizar ranking de afiliados",
      "Alertas de conteudo viral",
      "Feed de comunidade automatizado",
      "Suporte IA para usuarios",
      "Notificacoes de gamificacao",
      "Comandos de geracao de conteudo",
      "Relatorios de campanhas de anuncios",
    ]
  }
}
