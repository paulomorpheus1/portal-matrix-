import os
import subprocess
import platform

def run_command(cmd):
    try:
        result = subprocess.run(
            cmd,
            shell=True,
            capture_output=True,
            text=True,
            timeout=30
        )
        output = result.stdout + result.stderr
        return output[:5000] if output else "[Comando executado sem saída]"
    except Exception as e:
        return f"[Erro: {e}]"

def list_files(path="."):
    try:
        items = os.listdir(path)
        return "\n".join(items) if items else "(vazio)"
    except Exception as e:
        return f"[Erro: {e}]"

def read_file(path):
    try:
        with open(path, "r", encoding="utf-8") as f:
            return f.read()[:5000]
    except Exception as e:
        return f"[Erro: {e}]"

def system_info():
    return f"""Sistema: {platform.system()} {platform.version()}
Arquitetura: {platform.machine()}
Processador: {platform.processor()}
Node: {platform.node()}
Python: {platform.python_version()}"""
