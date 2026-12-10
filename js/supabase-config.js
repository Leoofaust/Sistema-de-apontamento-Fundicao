/* ==========================================================================
   supabase-config.js — Conexão com o Supabase (banco de dados e login)
   A chave abaixo é a chave PÚBLICA ("publishable"): ela pode ficar no código.
   Quem protege os dados é o próprio banco (RLS), não o segredo da chave.
   NUNCA coloque aqui a "service_role"/"secret key" nem senhas de usuários.
   Deixe SUPABASE_URL vazio para rodar em modo demonstração (dados em memória).
   ========================================================================== */
const SUPABASE_URL = 'https://sshaouvgedbgiayfkkyi.supabase.co';
const SUPABASE_KEY = 'sb_publishable_8S_YV7dPDJz9cOfLS239IA_bvtSc9Mr';
// SB = cliente do Supabase (null = modo demonstração, sem banco).
const SB =
  SUPABASE_URL && SUPABASE_KEY && window.supabase
    ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
        auth: {persistSession: true, autoRefreshToken: true, detectSessionInUrl: true}
      })
    : null;
