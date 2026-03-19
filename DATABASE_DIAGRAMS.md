# 📊 Diagramas do Banco de Dados Cuidar Bem

## Diagrama de Entidades e Relacionamentos (ERD)

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                         SISTEMA CUIDAR BEM - DATABASE ERD                       │
└─────────────────────────────────────────────────────────────────────────────────┘

                                    ┌────────────────┐
                                    │     USERS      │
                                    │   (Base Auth)  │
                                    ├────────────────┤
                                    │ id (PK)        │
                                    │ email (UQ)     │
                                    │ password_hash  │
                                    │ full_name      │
                                    │ user_type      │── 'responsible' ou 'elderly'
                                    │ age            │
                                    │ is_active      │
                                    │ created_at     │
                                    └────┬───────────┘
                                         │
                  ┌──────────────────────┼──────────────────────┬─────────────────┐
                  │                      │                      │                 │
                  │1:1 (FK)              │1:1 (FK)              │1:N (FK)         │1:N (FK)
                  ▼                      ▼                      ▼                 ▼
        ┌─────────────────────┐ ┌──────────────────────┐ ┌──────────────┐ ┌─────────────┐
        │ ELDERLY_PROFILES    │ │USER_SETTINGS         │ │ TASKS        │ │HEALTH_      │
        │  (Info de Saúde)    │ │(Preferências)        │ │(Tarefas)     │ │METRICS      │
        ├─────────────────────┤ ├──────────────────────┤ ├──────────────┤ ├─────────────┤
        │ id                  │ │ id                   │ │ id           │ │ id          │
        │ user_id (FK→users)  │ │ user_id (FK→users)   │ │ elderly_id   │ │ elderly_id  │
        │ blood_type          │ │ notifications_en.    │ │ created_by   │ │ recorded_by │
        │ health_conditions   │ │ dark_mode            │ │ title        │ │ metric_type │
        │ allergies           │ │ language             │ │ description  │ │ value_1     │
        │ primary_doctor_name │ │ timezone             │ │ category     │ │ value_2     │
        │ emergency_contact   │ │ whatsapp_alerts      │ │ time/date    │ │ unit        │
        └─────────────────────┘ │ daily_report_*       │ │ reminder     │ │ recorded_at │
                                └──────────────────────┘ │ is_completed │ └─────────────┘
                                                          │ frequency    │
                                                          │ is_active    │
                                                          └──────────────┘

        ┌──────────────────────────────────────────────────────────────┐
        │         RELACIONAMENTO: RESPONSIBLE ↔ ELDERLY               │
        ├──────────────────────────────────────────────────────────────┤
        │                                                              │
        │  ┌─────────────────────────────────────────────────┐       │
        │  │ RESPONSIBLE_ELDERLY_LINKS (Relacionamento M:N) │       │
        │  ├─────────────────────────────────────────────────┤       │
        │  │ id                                              │       │
        │  │ responsible_id (FK→users)  ◄──┐                │       │
        │  │ elderly_id (FK→users)      ◄──┤                │       │
        │  │ relationship               │  │                │       │
        │  │ is_primary_caregiver       │  │                │       │
        │  └─────────────────────────────────────────────────┘       │
        │                               │  │                         │
        │          Filha, Filho,        │  │   Responsável por       │
        │        Cuidador, etc.         │  │   estes idosos          │
        │                               │  │                         │
        └──────────────────────────────────────────────────────────────┘

        ┌──────────────────────────────────────────────────────────────┐
        │              FAMÍLIA E CONTATOS (1:N com USERS)              │
        ├──────────────────────────────────────────────────────────────┤
        │                                                              │
        │  ┌────────────────────┐      ┌─────────────────────┐       │
        │  │ FAMILY_MEMBERS     │      │ MEDICATIONS         │       │
        │  │                    │      │ (Medicamentos)      │       │
        │  ├────────────────────┤      ├─────────────────────┤       │
        │  │ id                 │      │ id                  │       │
        │  │ elderly_id (FK)    │      │ elderly_id (FK)     │       │
        │  │ name               │      │ medication_name     │       │
        │  │ relationship       │      │ dosage              │       │
        │  │ whatsapp_phone     │      │ prescribed_by       │       │
        │  │ email              │      │ start_date/end_date │       │
        │  │ is_emergency_      │      │ description         │       │
        │  │   contact          │      │ is_active           │       │
        │  │ notification_      │      └─────────────────────┘       │
        │  │   enabled          │                                     │
        │  └────────────────────┘                                     │
        │                                                              │
        │  ┌────────────────────┐      ┌─────────────────────┐       │
        │  │ MEDICAL_            │      │ ACTIVITY_LOGS       │       │
        │  │ APPOINTMENTS        │      │ (Histórico)         │       │
        │  │                    │      │                     │       │
        │  ├────────────────────┤      ├─────────────────────┤       │
        │  │ id                 │      │ id                  │       │
        │  │ elderly_id (FK)    │      │ elderly_id (FK)     │       │
        │  │ doctor_name        │      │ action_by_id (FK)   │       │
        │  │ specialty          │      │ action_type         │       │
        │  │ date/time          │      │ entity_type/id      │       │
        │  │ location           │      │ description         │       │
        │  │ status             │      │ details (JSON)      │       │
        │  │ notes              │      │ created_at          │       │
        │  └────────────────────┘      └─────────────────────┘       │
        │                                                              │
        │  ┌────────────────────┐      ┌─────────────────────┐       │
        │  │ WHATSAPP_          │      │ NOTIFICATIONS       │       │
        │  │ MESSAGES           │      │ (Sistema)           │       │
        │  │                    │      │                     │       │
        │  ├────────────────────┤      ├─────────────────────┤       │
        │  │ id                 │      │ id                  │       │
        │  │ elderly_id (FK)    │      │ user_id (FK)        │       │
        │  │ sent_by_id (FK)    │      │ elderly_id (FK)     │       │
        │  │ recipient_phone    │      │ title               │       │
        │  │ recipient_name     │      │ message             │       │
        │  │ message_text       │      │ notification_type   │       │
        │  │ message_type       │      │ is_read             │       │
        │  │ delivery_status    │      │ read_at             │       │
        │  │ sent_at/delivered_ │      │ action_url          │       │
        │  │   at               │      │ created_at          │       │
        │  └────────────────────┘      └─────────────────────┘       │
        │                                                              │
        │  ┌────────────────────┐      ┌─────────────────────┐       │
        │  │ SOS_ALERTS         │      │                     │       │
        │  │ (Emergência)       │      │ [Índices]           │       │
        │  │                    │      │                     │       │
        │  ├────────────────────┤      ├─────────────────────┤       │
        │  │ id                 │      │ • idx_users_email   │       │
        │  │ elderly_id (FK)    │      │ • idx_*_elderly_*   │       │
        │  │ triggered_at       │      │ • idx_*_created_at  │       │
        │  │ status             │      │ • idx_*_active      │       │
        │  │ location_lat/long  │      │ • idx_user_read     │       │
        │  │ details            │      │                     │       │
        │  │ responded_by_id    │      │                     │       │
        │  │ responded_at       │      │                     │       │
        │  │ resolved_at        │      │                     │       │
        │  └────────────────────┘      └─────────────────────┘       │
        │                                                              │
        └──────────────────────────────────────────────────────────────┘
```

---

## Fluxo de Dados: Criar Tarefa

```
Frontend         →    Supabase Client      →    Backend             →    Database
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

User clica em             TaskService            Edge Function         PostgreSQL
"+ Nova Tarefa"           .createTask()           validates & inserts
        │                       │                       │                   │
        ├─ openModal()          │                       │                   │
        │                       │                       │                   │
        ├─ userFill form        │                       │                   │
        │  (nome, hora,         │                       │                   │
        │   categoria, etc)     │                       │                   │
        │                       │                       │                   │
        └─ saveTask()           │                       │                   │
                                │                       │                   │
                    supabase    │                       │                   │
                    .from()     │                       │                   │
                    .insert()   │                       │                   │
                                │────────────────────►  │                   │
                                │ POST /insert          │                   │
                                │ elderlyId, taskData   │                   │
                                │                       │                   │
                                │  ✓ Validate auth      │                   │
                                │  ✓ Check permissions  │                   │
                                │                       │                   │
                                │                       ├───────────────►   │
                                │                       │ INSERT INTO       │
                                │                       │ tasks (...)       │
                                │                       │                   │
                                │                       │◄───────────────   │
                                │◄────────────────────  │ id: UUID          │
                                │ { id, created_at }   │                   │
                                │                       │                   │
        ◄───────────────────────┤                       │                   │
        │ data returned         │ + ActivityLog         │                   │
        │                       │   entry created       │                   │
        │  showToast()          │                       │                   │
        │  "Tarefa criada! ✅"  │                       │                   │
        │                       │                       │                   │
        └─ renderRoutine()      │                       │                   │
           (update UI)          │                       │                   │
```

---

## Fluxo de Dados: Disparar SOS

```
Frontend                        Backend                     External APIs
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Idoso clica em
"🆘 PEDIR SOCORRO"
        │
        └─ triggerSOS()
           │
           ├─ Insert SOS_ALERT
           │  (status: 'active')
           │
           ├─ Get FAMILY_MEMBERS
           │  where elderly_id
           │  and notification_enabled
           │
           ├─ For each member:
           │  └─ Send WhatsApp
           │     📲 "🚨 ALERTA DE EMERGÊNCIA! Verificar imediatamente!"
           │
           ├─ Create NOTIFICATION
           │  for each responsible
           │
           └─ Log ACTIVITY
              action_type: 'sos_triggered'

                                            │
                                            ├─► Twilio API
                                            │   messages.create()
                                            │   
                                            ├─► WhatsApp API
                                            │   send message to family
                                            │   
                                            └─► Email Service
                                                notify responsibles
```

---

## Fluxo de Dados: Dashboard

```
Frontend Load:
user → getTasks() 
     → getHealthMetrics() 
     → getAppointments()
     → getFamily()
     → getActivityLogs()

                    Supabase
                       ↓
                PostgreSQL
                       │
        ┌──────┬───────┼───────┬──────┐
        ▼      ▼       ▼       ▼      ▼
     TASKS  HEALTH  APPTS   FAMILY ACTIVITY
    (7 today)(3)(3 upcoming)(4)  (5 recent)
        │      │       │       │      │
        └──────┴───────┴───────┴──────┘
                       ↓
            Supabase Client
            aggregate data
                       ↓
            Dashboard State
            (state.tasks = [...])
                       ↓
            renderDashboard()
                       ↓
            UI Updates
            ✅ Stats cards
            ✅ Task list
            ✅ Activity feed
            ✅ Charts
```

---

## Matriz de Permissões (RLS)

```
┌─────────────────────────────────────────────────────────────────┐
│                    ROW LEVEL SECURITY (RLS)                     │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  Table            Responsible Can    Elderly Can    Other      │
│  ─────────────────────────────────────────────────────────────  │
│                                                                 │
│  elderly_profiles View own elderly    View own data  None ✗    │
│  tasks            Create/View/        View own       None ✗    │
│                   Update own          data                      │
│  health_metrics   View own elderly    View own       None ✗    │
│  medications      View own elderly    View own       None ✗    │
│  appointments     Create/View own     View own       None ✗    │
│  family_members   Create/View/        None ✗         None ✗    │
│                   Delete own                                    │
│  activity_logs    View own elderly    View own       None ✗    │
│  notifications    View own            View own       None ✗    │
│  sos_alerts       View own elderly    Create/Resp.   None ✗    │
│  whatsapp_msgs    Send to own         Send to own    None ✗    │
│                   elderly             family                    │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## Categorias de Tarefas

```
┌──────────────────────────────────────────────────────────────┐
│              TASK CATEGORIES (Categorias)                    │
├──────────────────────┬────────────────────────────────────────┤
│ Category  │ Emoji   │ Description                             │
│───────────┼────────┼─────────────────────────────────────────│
│ med       │ 💊     │ Medicamentos - Tomar remédios           │
│ health    │ ❤️     │ Saúde - Aferir pressão, glicose, etc.   │
│ hygiene   │ 🚿     │ Higiene - Banho, escova dentes., etc.   │
│ activity  │ 🏃     │ Atividade - Caminhada, exercício        │
│ other     │ 📌     │ Outro - Tarefas gerais                  │
│                                                              │
└──────────────────────────────────────────────────────────────┘
```

---

## Health Metrics: Tipos e Unidades

```
┌────────────────────────────────────────────────────────────┐
│              HEALTH METRICS (Métricas)                     │
├──────────────┬──────────┬────────────┬────────────────┤
│ Metric Type  │ Value    │ Unit       │ Normal Range   │
│──────────────┼──────────┼────────────┼────────────────┤
│ blood_       │ 2        │ mmHg       │ 120/80 mmHg    │
│ pressure     │ (sist/   │            │ (ideal)        │
│              │ diastol) │            │ <140/90        │
├──────────────┼──────────┼────────────┼────────────────┤
│ glucose      │ 1        │ mg/dL      │ 70-100 mg/dL   │
│              │          │            │ (jejum)        │
├──────────────┼──────────┼────────────┼────────────────┤
│ weight       │ 1        │ kg         │ Varia p/idade  │
├──────────────┼──────────┼────────────┼────────────────┤
│ temperature  │ 1        │ °C         │ 36.5 - 37.5°C  │
├──────────────┼──────────┼────────────┼────────────────┤
│ heart_rate   │ 1        │ bpm        │ 60-100 bpm     │
├──────────────┼──────────┼────────────┼────────────────┤
│ oxygen_      │ 1        │ %          │ >95%           │
│ saturation   │          │            │                │
└────────────────────────────────────────────────────────────┘
```

---

## Status e Estados

```
Tasks:
  ├─ is_completed: true | false
  └─ frequency: 'daily' | 'weekly' | 'specific' | 'once'

Medical Appointments:
  ├─ status: 'scheduled' | 'completed' | 'cancelled' | 'no-show'
  └─ reminded_at: timestamp | null

WhatsApp Messages:
  └─ delivery_status: 'pending' | 'sent' | 'delivered' | 'failed'

SOS Alerts:
  ├─ status: 'active' | 'responded' | 'resolved' | 'false_alarm'
  └─ responded_at: timestamp | null

Notifications:
  ├─ notification_type: 'reminder' | 'alert' | 'urgent' | 'info'
  └─ is_read: true | false
```

---

## Índices para Performance

```
Tabela          Índice                      Uso
──────────────────────────────────────────────────────────────
users           idx_users_email             Login(SELECT by email)
                idx_users_user_type         Filtrar por tipo

tasks           idx_tasks_elderly_date      Dashboard tasks (WHERE elderly_id AND date)
                idx_tasks_elderly_completed Completed tasks count

health_metrics  idx_health_metrics_elderly  Graph data (ORDER BY elderly, date)

appointments    idx_appt_elderly_date       Upcoming appointments

activity_logs   idx_activity_logs_elderly   Activity feed

notifications   idx_notif_user_read         Unread notifications

sos_alerts      idx_sos_elderly             Active SOS requests
```

---

## Exemplo: Query Complexa - Dashboard Completo

```sql
WITH elderly_stats AS (
  SELECT 
    e.id,
    e.full_name,
    COUNT(CASE WHEN t.is_completed=false AND t.scheduled_date=CURRENT_DATE THEN 1 END) as pending_tasks,
    COUNT(CASE WHEN t.is_completed=true AND t.scheduled_date=CURRENT_DATE THEN 1 END) as completed_tasks,
    COUNT(CASE WHEN ma.status='scheduled' AND ma.appointment_date >= CURRENT_DATE THEN 1 END) as upcoming_appointments,
    COUNT(CASE WHEN h.metric_type='blood_pressure' AND DATE(h.recorded_at)=CURRENT_DATE THEN 1 END) as health_records_today
  FROM users e
  LEFT JOIN tasks t ON e.id = t.elderly_id
  LEFT JOIN medical_appointments ma ON e.id = ma.elderly_id
  LEFT JOIN health_metrics h ON e.id = h.elderly_id
  WHERE e.user_type = 'elderly'
  GROUP BY e.id, e.full_name
)
SELECT * FROM elderly_stats
WHERE pending_tasks > 0 
   OR completed_tasks > 0 
   OR upcoming_appointments > 0;
```

---

Este documento fornece uma visão completa da arquitetura de dados do Cuidar Bem!
