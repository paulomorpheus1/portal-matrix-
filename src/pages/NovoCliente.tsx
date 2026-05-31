import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { createClient } from "../lib/supabase-service";

export function NovoCliente() {
  const nav = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    company: "",
    instagram: "",
    website: "",
    segment: "",
    description: "",
  });
  const [status, setStatus] = useState<"idle" | "saving" | "done">("idle");
  const [error, setError] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("saving");
    setError("");

    try {
      const client = await createClient({
        name: form.name,
        email: form.email,
        company: form.company,
        instagram_handle: form.instagram,
        description: form.description,
      });
      if (!client) throw new Error("Erro ao salvar no Supabase");
      setStatus("done");
      setTimeout(() => nav("/admin"), 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao salvar cliente");
      setStatus("idle");
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      <header className="border-b border-white/5">
        <div className="max-w-2xl mx-auto px-6 h-16 flex items-center gap-3">
          <Link to="/" className="text-matrix font-bold tracking-widest text-sm">PORTAL MATRIX</Link>
          <span className="text-[10px] text-white/30">/</span>
          <Link to="/admin" className="text-xs text-white/30 hover:text-white">Admin</Link>
          <span className="text-[10px] text-white/30">/</span>
          <span className="text-xs text-white/60">Novo Cliente</span>
        </div>
      </header>
      <div className="max-w-2xl mx-auto px-6 py-8 space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Novo Cliente</h1>
          <p className="text-sm text-white/30">Insira os dados que o Jarvis conecta tudo automaticamente</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid md:grid-cols-2 gap-4">
            <Field label="Nome do Cliente" name="name" value={form.name} onChange={handleChange} placeholder="Gabriela Pedrosa" />
            <Field label="Email" name="email" type="email" value={form.email} onChange={handleChange} placeholder="gabriela@email.com" />
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <Field label="Empresa" name="company" value={form.company} onChange={handleChange} placeholder="Unna Estética" />
            <Field label="Instagram" name="instagram" value={form.instagram} onChange={handleChange} placeholder="@unna_estetica" />
          </div>
          <Field label="Website (opcional)" name="website" value={form.website} onChange={handleChange} placeholder="https://" />
          <Field label="Segmento" name="segment" value={form.segment} onChange={handleChange} placeholder="estética, clínica, salão..." />
          <div className="space-y-2">
            <label className="text-[10px] uppercase tracking-widest text-white/40 ml-1">Descrição do Negócio</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Descreva o negócio do cliente, público-alvo, diferencial..."
              rows={4}
              className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 text-white text-sm focus:outline-none focus:border-matrix/50 resize-none"
            />
          </div>

          {error && <p className="text-red-400 text-xs">{error}</p>}
          <button
            type="submit"
            disabled={status !== "idle"}
            className="w-full h-14 bg-matrix text-black font-bold rounded-2xl hover:bg-matrix/80 transition-all disabled:opacity-40 text-sm tracking-wider uppercase"
          >
            {status === "idle" && "ATIVAR CLIENTE • JARVIS VAI CONECTAR TUDO"}
            {status === "saving" && "CONFIGURANDO PIPELINE..."}
            {status === "done" && "✓ CLIENTE ATIVO — PIPELINE PRONTO"}
          </button>
        </form>
      </div>
    </div>
  );
}

function Field({ label, name, value, onChange, placeholder, type = "text" }: {
  label: string; name: string; value: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string; type?: string;
}) {
  return (
    <div className="space-y-2">
      <label className="text-[10px] uppercase tracking-widest text-white/40 ml-1">{label}</label>
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full h-14 bg-white/5 border border-white/10 rounded-2xl px-5 text-white text-sm focus:outline-none focus:border-matrix/50"
      />
    </div>
  );
}
