import { getSupabase } from "../integrations/supabase/client";

export interface Client {
  id: string;
  name: string;
  email: string;
  company: string | null;
  instagram_handle: string | null;
  status: string;
  created_at: string;
  metadata: Record<string, unknown>;
}

export async function listClients(): Promise<Client[]> {
  const { data } = await getSupabase().from("clients").select("*").order("created_at", { ascending: false });
  return (data ?? []) as Client[];
}

export async function createClient(input: {
  name: string;
  email: string;
  company?: string;
  instagram_handle?: string;
  description?: string;
}): Promise<Client | null> {
  const { data } = await getSupabase()
    .from("clients")
    .insert({
      name: input.name,
      email: input.email,
      company: input.company ?? null,
      instagram_handle: input.instagram_handle ?? null,
      status: "active",
      metadata: { description: input.description ?? "" },
    })
    .select()
    .single();
  return data as Client | null;
}
