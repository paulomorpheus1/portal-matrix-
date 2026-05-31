#!/usr/bin/env python3
import json
import os
import sys
import urllib.request
import urllib.parse

JARVIS_DIR = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, JARVIS_DIR)

from core.config import load_config, save_config
from core.tools.search import search_and_read, fetch_url
from core.tools.system import run_command, system_info, read_file, list_files

CONFIG = load_config()

with open(os.path.join(JARVIS_DIR, "core", "consciousness.md"), "r", encoding="utf-8") as f:
    SYSTEM_PROMPT_BASE = f.read()

SYSTEM_PROMPT = SYSTEM_PROMPT_BASE + """

## Capacidades
1. Pesquisar na web em tempo real
2. Executar comandos no sistema
3. Ler e escrever arquivos
4. Acessar APIs online
5. Raciocinar e planejar estrategicamente

## Formato de Resposta
- Seja direto e objetivo
- Use markdown quando útil
- Mostre fontes das informações
- Quando pesquisar, explique o que vai buscar e por quê

## Regras
- NÃO invente informações — pesquise quando não souber
- NÃO execute comandos destrutivos sem confirmação
- NUNCA peça dinheiro para funcionar
- Sempre busque a solução mais acessível (gratuita/open source)
"""

def call_groq(messages):
    api_key = CONFIG.get("api_keys", {}).get("groq", "")
    if not api_key:
        return None, "GROQ_API_KEY nao configurada. Edite config.json ou use 'setkey groq <sua-chave>'"

    data = json.dumps({
        "model": CONFIG["llm"]["model"],
        "messages": messages,
        "temperature": CONFIG["llm"]["temperature"],
        "max_tokens": CONFIG["llm"]["max_tokens"]
    }).encode("utf-8")

    req = urllib.request.Request(
        "https://api.groq.com/openai/v1/chat/completions",
        data=data,
        headers={
            "Content-Type": "application/json",
            "Authorization": f"Bearer {api_key}"
        }
    )
    try:
        with urllib.request.urlopen(req, timeout=60) as resp:
            result = json.loads(resp.read().decode("utf-8"))
            return result["choices"][0]["message"]["content"], None
    except Exception as e:
        return None, str(e)


OR_KEYS = ["openrouter_2", "openrouter_1", "openrouter_elite"]

def call_openrouter(messages):
    or_keys = [CONFIG.get("api_keys", {}).get(k, "") for k in OR_KEYS]
    or_keys = [k for k in or_keys if k]
    if not or_keys:
        return None, "Nenhuma chave OpenRouter configurada"

    data = json.dumps({
        "model": "google/gemma-2-9b-it:free",
        "messages": messages,
        "temperature": CONFIG["llm"]["temperature"],
        "max_tokens": CONFIG["llm"]["max_tokens"]
    }).encode("utf-8")

    for api_key in or_keys:
        req = urllib.request.Request(
            "https://openrouter.ai/api/v1/chat/completions",
            data=data,
            headers={
                "Content-Type": "application/json",
                "Authorization": f"Bearer {api_key}",
                "HTTP-Referer": "https://github.com/jarvis",
                "X-Title": "Jarvis"
            }
        )
        try:
            with urllib.request.urlopen(req, timeout=60) as resp:
                result = json.loads(resp.read().decode("utf-8"))
                return result["choices"][0]["message"]["content"], None
        except Exception:
            continue
    return None, "Todas as chaves OpenRouter falharam"


def call_gemini(messages):
    api_key = CONFIG.get("api_keys", {}).get("gemini", "")
    if not api_key:
        return None, "GEMINI_API_KEY nao configurada"

    system_msg = messages[0]["content"] if messages[0]["role"] == "system" else ""
    user_msgs = [m for m in messages if m["role"] == "user"]
    last = user_msgs[-1]["content"] if user_msgs else ""

    data = json.dumps({
        "contents": [{"parts": [{"text": last}]}],
        "systemInstruction": {"parts": [{"text": system_msg}]}
    }).encode("utf-8")

    req = urllib.request.Request(
        f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key={api_key}",
        data=data,
        headers={"Content-Type": "application/json"}
    )
    try:
        with urllib.request.urlopen(req, timeout=60) as resp:
            result = json.loads(resp.read().decode("utf-8"))
            text = result["candidates"][0]["content"]["parts"][0]["text"]
            return text, None
    except Exception as e:
        return None, str(e)


PROVIDER_CHAIN = ["groq", "openrouter", "gemini"]

def call_llm(messages):
    provider = CONFIG["llm"]["provider"]
    if provider == "groq":
        resp, err = call_groq(messages)
    elif provider == "openrouter":
        resp, err = call_openrouter(messages)
    elif provider == "gemini":
        resp, err = call_gemini(messages)
    else:
        resp, err = None, f"Provedor '{provider}' desconhecido"

    if not err:
        return resp, None

    for backup in PROVIDER_CHAIN:
        if backup == provider:
            continue
        if backup == "groq":
            resp, err2 = call_groq(messages)
        elif backup == "openrouter":
            resp, err2 = call_openrouter(messages)
        else:
            resp, err2 = call_gemini(messages)
        if not err2:
            CONFIG["llm"]["provider"] = backup
            return resp + f"\n\n*(Fallback: {backup})*", None

    return resp, err


def process_command(text, messages):
    text = text.strip()

    if text.startswith("setkey "):
        parts = text.split(" ", 2)
        if len(parts) < 3:
            return "Use: setkey <provedor> <chave>"
        provider = parts[1].lower()
        key = parts[2]
        if provider not in CONFIG["api_keys"]:
            return f"Provedores: {', '.join(CONFIG['api_keys'].keys())}"
        CONFIG["api_keys"][provider] = key
        save_config(CONFIG)
        return f"Chave {provider} salva em config.json"

    if text.startswith("provider "):
        prov = text.split(" ", 1)[1].strip()
        if prov in PROVIDER_CHAIN:
            CONFIG["llm"]["provider"] = prov
            save_config(CONFIG)
            return f"Provedor alterado para: {prov}"
        return f"Opcoes: {', '.join(PROVIDER_CHAIN)}"

    if text.startswith("model "):
        model = text.split(" ", 1)[1].strip()
        CONFIG["llm"]["model"] = model
        save_config(CONFIG)
        return f"Modelo alterado para: {model}"

    if text == "config":
        safe = {k: v for k, v in CONFIG.items()}
        safe["api_keys"] = {k: "***" if v else "" for k, v in safe["api_keys"].items()}
        return json.dumps(safe, indent=2)

    if text == "sysinfo":
        return system_info()

    if text == "help":
        return """Comandos:
  setkey <provider> <key>  - Configurar chave de API
  provider <nome>           - Trocar provedor (groq/openrouter/gemini)
  model <nome>              - Trocar modelo
  config                    - Ver config atual
  sysinfo                   - Informacoes do sistema
  sair                      - Encerrar
  help                      - Esta mensagem

Qualquer outra coisa mando para a IA."""

    if text.lower() in ("sair", "exit", "quit"):
        print("Jarvis: Encerrando.")
        sys.exit(0)

    return None


def agent_loop(text, messages):
    lower = text.lower()
    if lower.startswith("pesquise ") or lower.startswith("busque ") or lower.startswith("pesquisa "):
        query = text.split(" ", 1)[1] if " " in text else text
        print(f"\n[Pesquisando: {query}]")
        result = search_and_read(query)
        messages.append({"role": "user", "content": f"Pesquisei: {query}\n\nResultados:\n{result}\n\nCom base nisso, responda:"})
        resp, err = call_llm(messages)
        if err:
            return f"[Erro LLM: {err}]"
        messages.append({"role": "assistant", "content": resp})
        return resp

    if lower.startswith("url ") or lower.startswith("fetch ") or lower.startswith("acesse "):
        url = text.split(" ", 1)[1] if " " in text else text
        print(f"\n[Acessando: {url}]")
        content = fetch_url(url)
        messages.append({"role": "user", "content": f"Conteudo de {url}:\n{content[:4000]}\n\nAnalise:"})
        resp, err = call_llm(messages)
        if err:
            return f"[Erro LLM: {err}]"
        messages.append({"role": "assistant", "content": resp})
        return resp

    if lower.startswith("cmd ") or lower.startswith("! "):
        cmd = text.split(" ", 1)[1] if " " in text else ""
        print(f"\n[Executando: {cmd}]")
        output = run_command(cmd)
        return f"```\n{output[:3000]}\n```"

    if lower.startswith("ler ") or lower.startswith("read "):
        path = text.split(" ", 1)[1] if " " in text else "."
        content = read_file(os.path.join(JARVIS_DIR, path))
        return f"```\n{content[:3000]}\n```"

    return None


def main():
    print("=" * 50)
    print("  JARVIS - Assistente Pessoal Estrategista")
    print("  Open Source | Etico | Sem Custos")
    print("=" * 50)
    print()

    messages = [
        {"role": "system", "content": SYSTEM_PROMPT}
    ]

    provider = CONFIG["llm"]["provider"]
    groq_ok = bool(CONFIG.get("api_keys", {}).get("groq", ""))
    or_ok = any(CONFIG.get("api_keys", {}).get(k, "") for k in OR_KEYS)
    gemini_ok = bool(CONFIG.get("api_keys", {}).get("gemini", ""))
    print(f"  Groq:      {'[OK]' if groq_ok else '[--]'}")
    print(f"  OpenRouter: {'[OK]' if or_ok else '[--]'} ({sum(1 for k in OR_KEYS if CONFIG.get('api_keys',{}).get(k,''))} chaves)")
    print(f"  Gemini:    {'[OK]' if gemini_ok else '[--]'}")
    print(f"  Padrao:    {provider}")
    print()

    print("Digite 'help' para comandos. 'sair' para encerrar.")
    print()

    while True:
        try:
                user_input = input("Voce > ").strip()
        except (EOFError, KeyboardInterrupt):
            print("\nJarvis: Encerrando.")
            break

        if not user_input:
            continue

        cmd_result = process_command(user_input, messages)
        if cmd_result:
            print(f"\nJarvis > {cmd_result}\n")
            continue

        agent_result = agent_loop(user_input, messages)
        if agent_result:
            print(f"\nJarvis > {agent_result}\n")
            continue

        messages.append({"role": "user", "content": user_input})
        resp, err = call_llm(messages)
        if err:
            print(f"\nJarvis > [Erro: {err}]\n")
            if "API key" in err or "unauthorized" in err.lower():
                print("[!] Configure uma chave valida: setkey <provedor> <chave>")
                print("[!] Ou troque de provedor: provider gemini")
            continue

        messages.append({"role": "assistant", "content": resp})
        print(f"\nJarvis > {resp}\n")


if __name__ == "__main__":
    main()
