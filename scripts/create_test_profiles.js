import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const envPath = path.resolve(__dirname, '../.env.local');
const envContent = fs.readFileSync(envPath, 'utf8');

const env = {};
envContent.split('\n').forEach(line => {
  const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
  if (match) {
    env[match[1]] = match[2];
  }
});

const url = env.VITE_SUPABASE_URL;
const key = env.SUPABASE_SERVICE_ROLE_KEY || env.VITE_SUPABASE_SERVICE_ROLE_KEY;

if (!url || !key) {
  console.error("Missing SUPABASE URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
  process.exit(1);
}

const supabase = createClient(url, key, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

const profiles = [
  { email: 'admin@teste.com', type: 'administrador', name: 'Admin Teste' },
  { email: 'coordenador@teste.com', type: 'coordenador', name: 'Coordenador Teste' },
  { email: 'professor@teste.com', type: 'professor', name: 'Professor Teste' },
  { email: 'aluno@teste.com', type: 'aluno', name: 'Aluno Teste' },
  { email: 'secretario@teste.com', type: 'secretario', name: 'Secretário Teste' }
];

async function createTestProfiles() {
  console.log("Iniciando a criação de perfis de teste...\n");

  for (const p of profiles) {
    // 1. Create user in auth.users
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email: p.email,
      password: '123456',
      email_confirm: true,
      user_metadata: {
        full_name: p.name,
        profile_type: p.type
      }
    });

    if (authError) {
      if (authError.message.includes("already registered") || authError.message.includes("already exists")) {
         console.log(`[AVISO] Usuário ${p.email} já existe no auth.`);
      } else {
         console.error(`[ERRO] Ao criar auth user para ${p.email}:`, authError.message);
         continue;
      }
    } else {
      console.log(`[OK] Usuário Auth criado: ${p.email}`);
    }

    // 2. Insert into user_profiles
    const { error: profileError } = await supabase
      .from('user_profiles')
      .upsert({
        user_email: p.email,
        full_name: p.name,
        profile_type: p.type,
        status: 'ativo'
      }, { onConflict: 'user_email' });

    if (profileError) {
      console.error(`[ERRO] Ao inserir no user_profiles para ${p.email}:`, profileError.message);
    } else {
      console.log(`[OK] Perfil adicionado/atualizado em user_profiles: ${p.email}`);
    }
    
    console.log('---');
  }

  console.log("\nProcesso concluído! Os usuários podem acessar usando as seguintes credenciais:");
  profiles.forEach(p => {
    console.log(`- ${p.type.padEnd(13, ' ')} -> Email: ${p.email} / Senha: 123456`);
  });
}

createTestProfiles();
