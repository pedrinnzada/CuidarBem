# 🏥 Cuidar Bem - Banco de Dados Supabase

Estrutura completa de banco de dados PostgreSQL para sistema de cuidado de idosos.

---

## 📁 Arquivos Criados

### 1. **database_schema.sql**
Arquivo SQL com o schema completo do banco de dados para Supabase.

**O que contém:**
- ✅ 12 tabelas principais
- ✅ Índices para performance
- ✅ Row Level Security (RLS) policies
- ✅ Dados de exemplo para testes
- ✅ Documentação de cada tabela

**Como usar:**
```
1. Abra Supabase Dashboard → SQL Editor
2. Crie uma nova query
3. Cole todo o conteúdo de database_schema.sql
4. Clique em "RUN"
```

---

### 2. **SUPABASE_INTEGRATION_GUIDE.md**
Guia completo de integração com exemplos de código.

**O que contém:**
- 📋 Setup passo a passo
- 🔌 Exemplos de funções JavaScript
- 🔐 Recomendações de segurança
- 📱 Integração com WhatsApp
- 📊 Queries SQL úteis
- ✅ Checklist de implementação

---

### 3. **supabase-client-helper.js**
Biblioteca JavaScript com 8 serviços prontos para usar.

**Serviços disponíveis:**

#### 🔐 **AuthService**
```javascript
AuthService.login(email, password)
AuthService.register(email, password, fullName, userType, age)
AuthService.logout()
AuthService.getCurrentUser()
```

#### ✅ **TaskService**
```javascript
TaskService.getTodayTasks(elderlyId)
TaskService.getAllTasks(elderlyId)
TaskService.createTask(elderlyId, createdById, taskData)
TaskService.completeTask(taskId, elderlyId, completedById)
TaskService.deleteTask(taskId, elderlyId, deletedById)
```

#### ❤️ **HealthService**
```javascript
HealthService.recordMetric(elderlyId, recordedById, metricType, value1, value2, unit, notes)
HealthService.getLatestMetrics(elderlyId, limit)
HealthService.getElderlyProfile(elderlyId)
```

#### 🏥 **AppointmentService**
```javascript
AppointmentService.createAppointment(elderlyId, appointmentData)
AppointmentService.getUpcomingAppointments(elderlyId)
AppointmentService.completeAppointment(appointmentId)
```

#### 👨‍👩‍👧 **FamilyService**
```javascript
FamilyService.getFamilyMembers(elderlyId)
FamilyService.addFamilyMember(elderlyId, memberData)
FamilyService.removeFamilyMember(familyMemberId)
```

#### 📲 **WhatsAppService**
```javascript
WhatsAppService.logMessage(...)
WhatsAppService.getMessageHistory(elderlyId, limit)
WhatsAppService.notifyAllFamily(elderlyId, sentById, messageText, messageType)
```

#### 📝 **ActivityService**
```javascript
ActivityService.logActivity(...)
ActivityService.getActivityLog(elderlyId, limit)
```

#### 🚨 **SOSService**
```javascript
SOSService.triggerSOS(elderlyId, details)
SOSService.markSOSAsResponded(sosId, respondedById)
```

#### 🔔 **NotificationService**
```javascript
NotificationService.createNotification(...)
NotificationService.getUnreadNotifications(userId)
NotificationService.markAsRead(notificationId)
```

---

## 🚀 Quick Start

### Passo 1: Criar Projeto Supabase
```bash
1. Vá para https://supabase.com
2. Clique em "Create a new project"
3. Escolha a região (Brasil)
4. Copie:
   - Project URL (SUPABASE_URL)
   - Anon Key (SUPABASE_ANON_KEY)
```

### Passo 2: Popular o Banco de Dados
```bash
1. SQL Editor → New Query
2. Cole o conteúdo de database_schema.sql
3. Clique em RUN
```

### Passo 3: Configurar Frontend
```javascript
// No seu index.html

// 1. Adicione o script do Supabase
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
<script src="supabase-client-helper.js"></script>

// 2. Configure as credenciais
<script>
  const SUPABASE_URL = 'https://seu-project-id.supabase.co';
  const SUPABASE_ANON_KEY = 'sua-anon-key-aqui';
  
  // Inicializar
  const sb = initSupabase();
</script>
```

### Passo 4: Use os Serviços
```javascript
// Exemplo: Login
const result = await SupabaseServices.AuthService.login('email@example.com', 'senha123');
if (result.success) {
  console.log('Login bem-sucedido!', result.user);
}

// Exemplo: Obter tarefas de hoje
const tasks = await SupabaseServices.TaskService.getTodayTasks(elderlyId);
console.log('Tarefas:', tasks);

// Exemplo: Completar tarefa
await SupabaseServices.TaskService.completeTask(taskId, elderlyId, responsibleId);

// Exemplo: Registrar métrica de saúde
await SupabaseServices.HealthService.recordMetric(
  elderlyId,
  responsibleId,
  'blood_pressure',  // tipo
  120,               // sistólica
  80,                // diastólica
  'mmHg',            // unidade
  'Medição matinal'  // notas
);

// Exemplo: Disparar SOS
await SupabaseServices.SOSService.triggerSOS(elderlyId, 'Queda em casa');
```

---

## 📊 Estrutura das Tabelas

```
┌─ users (Usuários)
│  ├─ email, password_hash
│  ├─ full_name, user_type (responsible | elderly)
│  └─ age, is_active, created_at, updated_at, last_login
│
├─ elderly_profiles (Perfil do Idoso)
│  ├─ user_id (referência → users)
│  ├─ blood_type, health_conditions, allergies
│  ├─ primary_doctor_name, primary_doctor_phone
│  └─ medications_notes, emergency_contact
│
├─ responsible_elderly_links (Relação Responsável-Idoso)
│  ├─ responsible_id, elderly_id (referências → users)
│  ├─ relationship (Filha, Filho, Cuidador, etc.)
│  └─ is_primary_caregiver (boolean)
│
├─ family_members (Familiares)
│  ├─ elderly_id (referência → users)
│  ├─ name, relationship, whatsapp_phone, email
│  └─ is_emergency_contact, notification_enabled
│
├─ tasks (Tarefas)
│  ├─ elderly_id, created_by_id (referências → users)
│  ├─ title, description, category (med | health | hygiene | activity | other)
│  ├─ scheduled_time, scheduled_date
│  ├─ reminder_minutes_before, frequency (daily | weekly | specific | once)
│  └─ is_completed, completed_at, completed_by_id
│
├─ health_metrics (Métricas de Saúde)
│  ├─ elderly_id (referência → users)
│  ├─ metric_type (blood_pressure | glucose | weight | temperature | heart_rate | oxygen_saturation)
│  ├─ value_1, value_2, unit
│  └─ recorded_at, notes
│
├─ medications (Medicamentos)
│  ├─ elderly_id (referência → users)
│  ├─ medication_name, dosage, description
│  ├─ prescribed_by, start_date, end_date
│  └─ is_active
│
├─ medical_appointments (Consultas)
│  ├─ elderly_id (referência → users)
│  ├─ doctor_name, specialty
│  ├─ appointment_date, appointment_time, location
│  ├─ status (scheduled | completed | cancelled | no-show)
│  └─ notes
│
├─ activity_logs (Histórico de Atividades)
│  ├─ elderly_id, action_by_id (referências → users)
│  ├─ action_type, entity_type, entity_id
│  ├─ description, details (JSON)
│  └─ created_at
│
├─ whatsapp_messages (Mensagens WhatsApp)
│  ├─ elderly_id, sent_by_id (referências → users)
│  ├─ recipient_phone, recipient_name
│  ├─ message_text, message_type (reminder | alert | notification | custom | sos)
│  ├─ delivery_status (pending | sent | delivered | failed)
│  └─ sent_at, delivered_at
│
├─ notifications (Notificações do Sistema)
│  ├─ user_id, elderly_id (referências → users)
│  ├─ title, message
│  ├─ notification_type (reminder | alert | urgent | info)
│  ├─ is_read, read_at
│  └─ action_url, created_at
│
├─ sos_alerts (Alertas de Emergência)
│  ├─ elderly_id (referência → users)
│  ├─ status (active | responded | resolved | false_alarm)
│  ├─ details, location_latitude, location_longitude
│  └─ triggered_at, responded_by_id, responded_at, resolved_at
│
└─ user_settings (Configurações do Usuário)
   ├─ user_id (referência → users)
   ├─ notifications_enabled, dark_mode
   ├─ language (pt-BR | en-US), timezone
   ├─ whatsapp_alerts_enabled
   └─ daily_report_enabled, daily_report_time
```

---

## 🔐 Segurança

### Row Level Security (RLS)
Já pré-configurado:
- ✅ Usuários veem apenas seus dados
- ✅ Responsáveis veem apenas idosos sob seus cuidados
- ✅ Idosos veem apenas seus dados

### Proteção de Dados
- ✅ Senhas nunca são armazenadas em texto plano
- ✅ Use Supabase Auth para melhor segurança
- ✅ ANON_KEY pode ser exposta no frontend
- ✅ SERVICE_KEY deve ficar protegida no backend

---

## 📱 Integração WhatsApp

A estrutura foi feita para suportar qualquer provedor:

### Opção 1: **Twilio** (Recomendado para começar)
```javascript
// Backend (Node.js)
const twilio = require('twilio');
const client = twilio(accountSid, authToken);

async function sendWhatsApp(phone, message) {
  return client.messages.create({
    from: 'whatsapp:+14155552671',
    to: `whatsapp:${phone}`,
    body: message
  });
}
```

### Opção 2: **WhatsApp Business API**
- Mais caro (~$0.01 por mensagem)
- Mais confiável
- Requer aprovação do Meta

### Opção 3: **WAHA** (Self-hosted gratuito)
- Roda localmente
- Sem aprovação da Meta
- Excelente para desenvolvimento

---

## 🔄 Fluxo de Dados Recomendado

```
┌─────────────────────┐
│   Frontend HTML     │
│  (index.html com   │
│   formulários)     │
└──────────┬──────────┘
           │
┌──────────▼──────────┐
│ supabase-client-    │
│ helper.js           │
│ (8 Services)        │
└──────────┬──────────┘
           │
┌──────────▼──────────┐
│ Supabase Client     │
│ (@supabase/js)      │
└──────────┬──────────┘
           │
┌──────────▼──────────┐
│ Supabase Backend    │
│ Edge Functions      │
│ (Node.js/Deno)      │
└──────────┬──────────┘
           │
┌──────────▼──────────┐    ┌─────────────────┐
│ PostgreSQL          │    │ WhatsApp API    │
│ Database            ├───→│ (Twilio/Meta)   │
│ (Tabelas)           │    └─────────────────┘
└─────────────────────┘
```

---

## 🧪 Testes

### Conta de Demo
```
Responsável:
- Email: demo@responsavel.com
- Senha: 123456

Idoso:
- Email: demo@idoso.com
- Senha: 123456
```

### Dados de Teste
- 3 familiares cadastrados
- 7 tarefas para hoje
- 3 agendamentos futuros
- 2 medicamentos ativo

---

## 🚨 Troubleshooting

### Erro: "Invalid API key"
```
❌ Verifique se SUPABASE_URL e SUPABASE_ANON_KEY estão corretos
✅ Copie novamente do Supabase Dashboard → Settings → API
```

### Erro: "row level security violation"
```
❌ Você não tem permissão para acessar esses dados
✅ Verifique se as RLS policies estão corretas
✅ Confirme que o usuário tem acesso àqueles registros
```

### Erro: "relation does not exist"
```
❌ A tabela não foi criada
✅ Execute o database_schema.sql novamente
✅ Verifique se não houve erro durante a execução
```

### Mensagens WhatsApp não chegam
```
❌ Integração com WhatsApp não está configurada
✅ Configure Twilio ou outra solução
✅ Use a função NotifyAllFamily para testar
✅ Verifique o número de telefone (com código país)
```

---

## 📊 Queries Úteis

### Dashboard Responsável
```sql
SELECT 
  e.full_name as elderly_name,
  ep.health_conditions,
  COUNT(CASE WHEN t.is_completed=false AND t.scheduled_date=CURRENT_DATE THEN 1 END) as pending_tasks,
  COUNT(CASE WHEN t.is_completed=true AND t.scheduled_date=CURRENT_DATE THEN 1 END) as completed_tasks
FROM responsible_elderly_links rel
JOIN users e ON rel.elderly_id = e.id
JOIN elderly_profiles ep ON e.id = ep.user_id
LEFT JOIN tasks t ON e.id = t.elderly_id
WHERE rel.responsible_id = auth.uid()
GROUP BY e.full_name, ep.health_conditions;
```

### Últimas Métricas de Cada Tipo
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

### Tarefas Vencidas
```sql
SELECT * FROM tasks
WHERE elderly_id = $1
  AND scheduled_date < CURRENT_DATE
  AND is_completed = false
  AND is_active = true
ORDER BY scheduled_date DESC;
```

---

## 📞 Contato & Suporte

- 📚 [Docs Supabase](https://supabase.com/docs)
- 💬 [Discord Supabase](https://discord.supabase.io)
- 🐛 [GitHub Issues](https://github.com/supabase/supabase/issues)
- 📧 Email: seu-email@example.com

---

## 📄 Licença

Este projeto é fornecido como está para fins educacionais e de desenvolvimento.

---

## ✨ Desenvolvido com ❤️

**Cuidar Bem** - Cuidado com Amor, Segurança e Tecnologia

*Desenvolvido por Pedro Nascimento*
