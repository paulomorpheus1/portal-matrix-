# Jarvis - Personal Hacker AI

IA hacker pessoal, ética e open source. Motor: **opencode**.

## Requisitos
- [opencode](https://opencode.ai) instalado (já instalado)
- Terminal (PowerShell, CMD, WezTerm)

## Como usar

### Direto na pasta do projeto
```powershell
cd $env:USERPROFILE\Documents\Jarvis
opencode
```

### De qualquer lugar (Jarvis global)
```powershell
opencode
```
A personalidade Jarvis é carregada automaticamente via `~/.config/opencode/AGENTS.md`.

## Comandos custom

| Comando | Descrição |
|---------|-----------|
| `/pesquise <termo>` | Pesquisa web detalhada |
| `/busque <oportunidade>` | Busca ofertas, descontos, trials |
| `/pesquisa <topico>` | Pesquisa aprofundada |
| `/hack <problema>` | Brechas, atalhos, soluções criativas |
| `/plan <objetivo>` | Plano de ação estratégico |
| `/atualizar` | Atualiza base de conhecimento |
| `/lembrar <assunto>` | Consulta memória do Jarvis |

## Estrutura
```
Jarvis/
├── .opencode/opencode.json   # Config do projeto
├── core/consciousness.md     # Personalidade
├── core/memory/              # Base de conhecimento
├── config.json               # Chaves e APIs
├── jarvis.py                 # Script auxiliar
└── README.md
```

Pasta global de config: `~/.config/opencode/`
- `AGENTS.md` — Personalidade global do Jarvis
- `agent/jarvis.md` — Agente Jarvis
- `opencode.jsonc` — Config global

## Filosofia
- 100% open source | Ético mas estratégico
- Aproveita brechas e vantagens lícitas
- Pesquisa antes de agir
- Stack de ferramentas livres
