/**
 * =====================================================
 * INTEGRAÇÃO SUPABASE - INSTRUÇÕES E MODIFICAÇÕES
 * Transforma localStorage em banco de dados real
 * =====================================================
 */

// PASSO 1: Adicione estas linhas NO FINAL do <head> do index.html
// (logo após as tags de CSS e antes do fechamento </head>)

/*
<!--- Supabase SDK --->
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
*/

// PASSO 2: Adicione no INÍCIO do <script> (logo após <script>)

/*
// ===== SUPABASE CONFIGURATION =====
const SUPABASE_URL = 'https://seu-project-id.supabase.co';
const SUPABASE_ANON_KEY = 'sua-anon-key-aqui';

let supabaseClient;

function initSupabase() {
  supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  return supabaseClient;
}

// Inicializa quando a página carrega
window.addEventListener('DOMContentLoaded', () => {
  if (window.supabase) {
    initSupabase();
  }
});
*/

// PASSO 3: SUBSTITUA a função doLogin() pela versão com Supabase

/*
async function doLogin() {
  const email = document.getElementById('loginEmail').value.trim();
  const pass = document.getElementById('loginPassword').value;

  if (!email || !pass) {
    showToast('Preencha e-mail e senha', 'error');
    return;
  }

  try {
    // Tentar login com Supabase Auth
    const { data, error } = await supabaseClient.auth.signInWithPassword({
      email: email,
      password: pass,
    });

    if (error) {
      // Se falhar, verificar se é conta demo
      if (email === 'demo@responsavel.com' && pass === '123456') {
        loginAs({ 
          id: 'demo-responsible',
          name: 'Ana Paula', 
          email, 
          type: 'responsible' 
        });
        return;
      }
      if (email === 'demo@idoso.com' && pass === '123456') {
        loginAs({ 
          id: 'demo-elderly',
          name: 'José Antônio', 
          email, 
          type: 'elderly' 
        });
        return;
      }
      showToast('E-mail ou senha incorretos', 'error');
      return;
    }

    // Login bem-sucedido
    const user = data.user;
    const { data: userData } = await supabaseClient
      .from('users')
      .select('full_name, user_type')
      .eq('id', user.id)
      .single();

    loginAs({
      id: user.id,
      name: userData.full_name || email.split('@')[0],
      email: user.email,
      type: userData.user_type || 'responsible'
    });

  } catch (err) {
    console.error('Erro no login:', err);
    showToast('Erro ao fazer login: ' + err.message, 'error');
  }
}
*/

// PASSO 4: SUBSTITUA a função doRegister()

/*
async function doRegister() {
  const name = document.getElementById('regName').value.trim();
  const email = document.getElementById('regEmail').value.trim();
  const pass = document.getElementById('regPassword').value;
  const age = document.getElementById('regAge').value;

  if (!name || !email || !pass) {
    showToast('Preencha os campos obrigatórios', 'error');
    return;
  }

  try {
    // Criar conta no Supabase Auth
    const { data: authData, error: authError } = await supabaseClient.auth.signUp({
      email: email,
      password: pass,
    });

    if (authError) {
      showToast('Erro ao criar conta: ' + authError.message, 'error');
      return;
    }

    // Criar registro na tabela users
    const { error: dbError } = await supabaseClient
      .from('users')
      .insert({
        id: authData.user.id,
        email: email,
        full_name: name,
        user_type: currentUserType,
        age: age ? parseInt(age) : null,
        password_hash: pass, // Considere usar hash no backend
      });

    if (dbError) {
      showToast('Erro ao registrar: ' + dbError.message, 'error');
      return;
    }

    // Se for idoso, criar perfil de saúde
    if (currentUserType === 'elderly') {
      await supabaseClient.from('elderly_profiles').insert({
        user_id: authData.user.id,
      });
    }

    showToast('Conta criada com sucesso! 🎉', 'success');
    loginAs({
      id: authData.user.id,
      name: name,
      email: email,
      type: currentUserType
    });

  } catch (err) {
    console.error('Erro no registro:', err);
    showToast('Erro ao registrar: ' + err.message, 'error');
  }
}
*/

// PASSO 5: SUBSTITUA a função saveState()

/*
function saveState() {
  // Salvar no localStorage como backup
  try { 
    localStorage.setItem('cuidarbem_state', JSON.stringify(state)); 
  } catch(e) {}

  // Se autenticado, sincronizar com Supabase
  if (state.currentUser && supabaseClient) {
    syncStateToSupabase();
  }
}

async function syncStateToSupabase() {
  try {
    // Sincronizar tarefas
    if (state.tasks && state.tasks.length > 0) {
      for (const task of state.tasks) {
        if (!task.synced) {
          await supabaseClient.from('tasks').upsert({
            elderly_id: state.elderlyProfile?.user_id,
            title: task.name,
            description: task.desc,
            category: task.category,
            scheduled_time: task.time,
            reminder_minutes_before: task.reminder,
            is_completed: task.done,
          });
          task.synced = true;
        }
      }
    }

    // Sincronizar familiares
    if (state.family && state.family.length > 0) {
      for (const member of state.family) {
        if (!member.synced) {
          await supabaseClient.from('family_members').upsert({
            elderly_id: state.elderlyProfile?.user_id,
            name: member.name,
            relationship: member.rel,
            whatsapp_phone: member.phone,
          });
          member.synced = true;
        }
      }
    }
  } catch (err) {
    console.error('Erro ao sincronizar:', err);
  }
}
*/

// PASSO 6: SUBSTITUA a função doLogout()

/*
async function doLogout() {
  try {
    if (supabaseClient && state.currentUser) {
      await supabaseClient.auth.signOut();
    }
  } catch(err) {
    console.error('Erro ao fazer logout:', err);
  }

  state.currentUser = null;
  saveState();
  showScreen('screen-landing');
  showToast('Até logo! 👋');
}
*/

// ===== INSTRUÇÕES RÁPIDAS =====

/*
1. CRIAR PROJETO SUPABASE
   - Vá para https://supabase.com
   - Create new project
   - Copie: Project URL e Anon Key

2. POPULAR BANCO DE DADOS
   - SQL Editor → New query
   - Cole database_schema.sql
   - Clique em RUN

3. CONFIGURAR NO index.html
   - Abra index.html
   - Procure por </head>
   - Adicione antes do </head>:
     <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>

4. ADICIONAR CONFIGURAÇÃO
   - Procure por <script> (abertura)
   - Logo após, adicione:
     const SUPABASE_URL = 'https://seu-project-id.supabase.co';
     const SUPABASE_ANON_KEY = 'sua-chave-aqui';
     let supabaseClient;
     function initSupabase() {
       supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
     }
     window.addEventListener('DOMContentLoaded', () => {
       if (window.supabase) initSupabase();
     });

5. SUBSTITUIR FUNÇÕES
   - Substitua: doLogin(), doRegister(), doLogout(), saveState()
   - Os códigos estão comentados acima

6. PUBLICAR NO VERCEL
   - git add .
   - git commit -m "Integrate Supabase"
   - git push
   - Vercel automaticamente detecta e faz deploy

7. TESTAR
   - Crie uma conta nova
   - Faça login
   - Dados devem estar no banco de dados Supabase
*/

console.log('📋 Veja as instruções acima para integrar Supabase!');
