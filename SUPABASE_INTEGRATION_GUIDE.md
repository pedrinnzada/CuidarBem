# 📊 Cuidar Bem - Guia de Integração com Supabase

## 🚀 Setup do Banco de Dados

### 1. Criar Projeto no Supabase
- Acesse [supabase.com](https://supabase.com)
- Crie um novo projeto (escolha a região: Brazil/São Paulo se disponível)
- Copie as credenciais: **Project URL** e **Anon Key**

### 2. Popular o Banco de Dados
1. Vá para **SQL Editor** no Supabase Dashboard
2. Crie uma nova query
3. Cole todo o conteúdo de `database_schema.sql`
4. Execute (Run) - isso criará todas as tabelas e dados de exemplo

### 3. Integração no Front-end

```javascript
// Instale o cliente Supabase
npm install @supabase/supabase-js

// Ou via CDN (para o seu HTML)
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
```

### 4. Configure as Credenciais

```javascript
// No seu index.html, adicione isso antes do último <script>
const SUPABASE_URL = 'https://seu-project-id.supabase.co';
const SUPABASE_ANON_KEY = 'sua-anon-key-aqui';

const supabase = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
```

---

## 📋 Tabelas Criadas

### **users**
Armazena todos os usuários (Responsáveis e Idosos)
```sql
- id (UUID)
- email (único)
- password_hash
- full_name
- user_type: 'responsible' | 'elderly'
- age
- is_active
- created_at, updated_at, last_login
```

### **elderly_profiles**
Informações de saúde do idoso
```sql
- id, user_id (referência)
- blood_type: 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'
- health_conditions: texto descritivo (Hipertensão, Diabetes, etc.)
- allergies: lista de alergias
- primary_doctor_name, primary_doctor_phone
- medications_notes, emergency_contact
```

### **responsible_elderly_links**
Relacionamento entre Responsáveis e Idosos
```sql
- responsible_id → users.id
- elderly_id → users.id
- relationship: 'Filha', 'Filho', 'Neto', 'Cuidador', 'Esposo', etc.
- is_primary_caregiver: boolean (quem é o responsável principal)
```

### **family_members**
Contatos de familiares que recebem mais notificações
```sql
- elderly_id → users.id
- name, relationship
- whatsapp_phone (com código país: +55)
- email
- is_emergency_contact
- notification_enabled
```

### **tasks**
Tarefas diárias (medicamentos, higiene, atividades, saúde)
```sql
- elderly_id → users.id
- created_by_id → users.id (quem criou)
- title, description
- category: 'med' | 'health' | 'hygiene' | 'activity' | 'other'
- scheduled_time: HH:MM:SS
- scheduled_date: DATE
- reminder_minutes_before: número (20, 30, etc.)
- is_completed, completed_at, completed_by_id
- frequency: 'daily' | 'weekly' | 'specific' | 'once'
- is_active
```

### **health_metrics**
Medições de saúde diárias
```sql
- elderly_id → users.id
- metric_type: 'blood_pressure' | 'glucose' | 'weight' | 'temperature' | 'heart_rate' | 'oxygen_saturation'
- value_1, value_2 (ex: pressão: 120 e 80)
- unit: 'mmHg', 'mg/dL', 'kg', '°C', 'bpm', '%'
- recorded_at, notes
```

### **medications**
Medicamentos prescritos
```sql
- elderly_id → users.id
- medication_name, dosage
- prescribed_by (nome do médico)
- start_date, end_date
- is_active
- description
```

### **medical_appointments**
Consultas médicas agendadas
```sql
- elderly_id → users.id
- doctor_name, specialty: 'Cardiologia', 'Endocrinologia', 'Neurologia', etc.
- appointment_date, appointment_time
- location: endereço da clínica/hospital
- status: 'scheduled' | 'completed' | 'cancelled' | 'no-show'
- notes
```

### **activity_logs**
Histórico de todas as ações no sistema
```sql
- elderly_id → users.id
- action_by_id → users.id (quem fez)
- action_type: 'task_completed', 'medication_added', 'health_metric_recorded', 'appointment_scheduled', 'sos_triggered'
- entity_type: qual tipo de entidade (task, medication, appointment, etc.)
- entity_id: o ID da entidade
- description, details (JSON com mais informações)
```

### **whatsapp_messages**
Histórico de mensagens WhatsApp enviadas
```sql
- elderly_id → users.id
- sent_by_id → users.id (responsável que enviou)
- recipient_phone: '+55 31 98807-7126'
- recipient_name
- message_text
- message_type: 'reminder' | 'alert' | 'notification' | 'custom' | 'sos'
- delivery_status: 'pending' | 'sent' | 'delivered' | 'failed'
- sent_at, delivered_at
```

### **notifications**
Notificações internas do sistema
```sql
- user_id → users.id (quem recebe)
- elderly_id → users.id (sobre qual idoso)
- title, message
- notification_type: 'reminder' | 'alert' | 'urgent' | 'info'
- is_read, read_at
- action_url (link para ação)
```

### **sos_alerts**
Pedidos de socorro de emergência
```sql
- elderly_id → users.id (quem acionou)
- triggered_at (quando foi acionado)
- status: 'active' | 'responded' | 'resolved' | 'false_alarm'
- location_latitude, location_longitude
- details (descrição)
- responded_by_id → users.id (quem respondeu)
- responded_at, resolved_at
```

### **user_settings**
Preferências de cada usuário
```sql
- user_id → users.id
- notifications_enabled, dark_mode
- language: 'pt-BR', 'en-US'
- timezone: 'America/Sao_Paulo'
- whatsapp_alerts_enabled
- daily_report_enabled, daily_report_time
```

---

## 🔌 Exemplos de Funções JavaScript para Integração

### Login
```javascript
async function loginUser(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email,
    password: password
  });
  
  if (error) {
    console.error('Erro ao fazer login:', error.message);
    return null;
  }
  
  return data.user;
}
```

### Obter Tarefas do Dia
```javascript
async function getTodayTasks(elderlyId) {
  const today = new Date().toISOString().split('T')[0];
  
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .eq('elderly_id', elderlyId)
    .eq('scheduled_date', today)
    .eq('is_active', true)
    .order('scheduled_time', { ascending: true });
  
  if (error) {
    console.error('Erro:', error.message);
    return [];
  }
  
  return data;
}
```

### Marcar Tarefa como Concluída
```javascript
async function completeTask(taskId, responsibleId) {
  const { data, error } = await supabase
    .from('tasks')
    .update({
      is_completed: true,
      completed_at: new Date().toISOString(),
      completed_by_id: responsibleId
    })
    .eq('id', taskId);
  
  if (error) {
    console.error('Erro:', error.message);
    return false;
  }
  
  // Registrar no activity log
  await supabase.from('activity_logs').insert({
    elderly_id: elderlyId,
    action_by_id: responsibleId,
    action_type: 'task_completed',
    entity_type: 'task',
    entity_id: taskId,
    description: `Tarefa concluída`
  });
  
  return true;
}
```

### Adicionar Métrica de Saúde
```javascript
async function recordHealthMetric(elderlyId, metricType, value1, value2, unit, notes) {
  const { data, error } = await supabase
    .from('health_metrics')
    .insert({
      elderly_id: elderlyId,
      metric_type: metricType,
      value_1: value1,
      value_2: value2,
      unit: unit,
      notes: notes,
      recorded_by_id: currentUserId
    });
  
  if (error) {
    console.error('Erro:', error.message);
    return null;
  }
  
  return data;
}
```

### Enviar Notificação WhatsApp
```javascript
async function sendWhatsAppMessage(elderlyId, recipientPhone, message, messageType = 'notification') {
  const { data, error } = await supabase
    .from('whatsapp_messages')
    .insert({
      elderly_id: elderlyId,
      sent_by_id: currentUserId,
      recipient_phone: recipientPhone,
      message_text: message,
      message_type: messageType,
      delivery_status: 'pending'
    });
  
  if (error) {
    console.error('Erro:', error.message);
    return null;
  }
  
  // Aqui você integraria com a API do WhatsApp Business
  // por exemplo, usando Twilio ou outra solução
  
  return data;
}
```

### Obter Histórico de Atividades
```javascript
async function getActivityLog(elderlyId, limit = 20) {
  const { data, error } = await supabase
    .from('activity_logs')
    .select(`
      id, 
      action_type, 
      description, 
      created_at,
      action_by:action_by_id (full_name)
    `)
    .eq('elderly_id', elderlyId)
    .order('created_at', { ascending: false })
    .limit(limit);
  
  if (error) {
    console.error('Erro:', error.message);
    return [];
  }
  
  return data;
}
```

### Trigado SOS
```javascript
async function triggerSOS(elderlyId, details = null) {
  const { data, error } = await supabase
    .from('sos_alerts')
    .insert({
      elderly_id: elderlyId,
      status: 'active',
      details: details
    });
  
  if (error) {
    console.error('Erro ao disparar SOS:', error.message);
    return null;
  }
  
  // Notificar todos os familiares via WhatsApp
  const familyMembers = await supabase
    .from('family_members')
    .select('name, whatsapp_phone')
    .eq('elderly_id', elderlyId);
  
  const sosMessage = `🚨 ALERTA DE EMERGÊNCIA! ${details || 'Pedido de socorro recebido'}. Verificar imediatamente!`;
  
  for (let member of familyMembers.data) {
    await sendWhatsAppMessage(elderlyId, member.whatsapp_phone, sosMessage, 'sos');
  }
  
  return data;
}
```

---

## 🔐 Segurança

### Row Level Security (RLS)
O schema já inclui políticas RLS que:
- ✅ Usuários só podem ver seus próprios dados
- ✅ Responsáveis só veem idosos sob seus cuidados
- ✅ Idosos só veem suas próprias tarefas e dados

### Senhas
- Nunca envie senhas em texto plano
- Use hash bcrypt no backend
- Considere usar `supabase.auth` em vez de gerenciar senhas manualmente

### Chaves de API
- A `ANON_KEY` é segura para usar no front-end
- Crie uma `SERVICE_KEY` para operações no backend (nunca exponha no front-end)

---

## 📱 Integração com WhatsApp

### Opções Recomendadas:

1. **Twilio** (mais fácil)
   ```javascript
   const twilio = require('twilio');
   const client = twilio(accountSid, authToken);
   
   async function sendTwilioMessage(phone, message) {
     return client.messages.create({
       to: phone,
       from: process.env.TWILIO_PHONE,
       body: message
     });
   }
   ```

2. **WhatsApp Business API** (oficial)
   - Mais caro mas mais confiável
   - Requer aprovação do Meta

3. **WAHA** (self-hosted gratuito)
   - Roda localmente
   - Sem aprovação da Meta

---

## 🔄 Fluxo de Dados Recomendado

```
Frontend (Vue/React)
    ↓
Supabase Client (JavaScript)
    ↓
Supabase Database (PostgreSQL)
    ↓
Edge Functions / Backend (Node.js)
    ↓
WhatsApp API / Email Service
    ↓
Notificação para Familiares
```

---

## 📊 Queries Úteis

### Obter Dashboard do Responsável
```sql
SELECT 
  e.id,
  u.full_name as elderly_name,
  ep.blood_type,
  ep.health_conditions,
  COUNT(CASE WHEN t.is_completed = false AND t.scheduled_date = CURRENT_DATE THEN 1 END) as pending_tasks,
  COUNT(CASE WHEN t.is_completed = true AND t.scheduled_date = CURRENT_DATE THEN 1 END) as completed_tasks,
  (SELECT COUNT(*) FROM medical_appointments WHERE elderly_id = e.id AND status = 'scheduled' AND appointment_date >= CURRENT_DATE LIMIT 1) as upcoming_appointments
FROM responsible_elderly_links rel
JOIN users e ON rel.elderly_id = e.id
JOIN elderly_profiles ep ON e.id = ep.user_id
LEFT JOIN tasks t ON e.id = t.elderly_id
WHERE rel.responsible_id = $1
GROUP BY e.id, u.full_name, ep.blood_type, ep.health_conditions;
```

### Últimas Métricas de Saúde
```sql
SELECT DISTINCT ON (metric_type)
  metric_type,
  value_1,
  value_2,
  unit,
  recorded_at
FROM health_metrics
WHERE elderly_id = $1
ORDER BY metric_type, recorded_at DESC;
```

---

## ✅ Checklist de Implementação

- [ ] Criar projeto Supabase
- [ ] Executar schema.sql
- [ ] Configurar variáveis de ambiente
- [ ] Instalar @supabase/supabase-js
- [ ] Implementar autenticação
- [ ] Conectar formulários às tabelas
- [ ] Implementar RLS policies
- [ ] Setup WhatsApp integration
- [ ] Criar edge functions para automação
- [ ] Testar com dados reais
- [ ] Deploy em produção

---

## 📞 Suporte

- Docs Supabase: https://supabase.com/docs
- Discord Supabase: https://discord.supabase.io
- Seu contato de suporte do projeto
