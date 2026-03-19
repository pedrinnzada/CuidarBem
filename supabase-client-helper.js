/**
 * =====================================================
 * CUIDAR BEM - SUPABASE CLIENT HELPER
 * Facilita integração com banco de dados Supabase
 * =====================================================
 */

// Configuração
const SUPABASE_URL = 'https://seu-project-id.supabase.co';
const SUPABASE_ANON_KEY = 'sua-anon-key-aqui';

let supabaseClient;

// Inicializa o cliente Supabase
function initSupabase() {
  supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  return supabaseClient;
}

// ===== AUTHENTICATION =====
class AuthService {
  /**
   * Faz login do usuário
   */
  static async login(email, password) {
    try {
      const { data, error } = await supabaseClient.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      // Salvar user type no estado
      const userData = await supabaseClient
        .from('users')
        .select('user_type')
        .eq('id', data.user.id)
        .single();

      return {
        success: true,
        user: data.user,
        userType: userData.data?.user_type,
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  /**
   * Registra novo usuário
   */
  static async register(email, password, fullName, userType, age = null) {
    try {
      // Criar usuário no Auth
      const { data: authData, error: authError } = await supabaseClient.auth.signUp({
        email,
        password,
      });

      if (authError) throw authError;

      // Criar registro na tabela users
      const { error: dbError } = await supabaseClient.from('users').insert({
        id: authData.user.id,
        email,
        full_name: fullName,
        user_type: userType,
        age,
        password_hash: password, // Na produção, fazer hash no backend
      });

      if (dbError) throw dbError;

      // Se for idoso, criar elderly_profiles
      if (userType === 'elderly') {
        await supabaseClient.from('elderly_profiles').insert({
          user_id: authData.user.id,
        });
      }

      return { success: true, user: authData.user };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  /**
   * Faz logout
   */
  static async logout() {
    try {
      const { error } = await supabaseClient.auth.signOut();
      if (error) throw error;
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  /**
   * Obtém usuário atual
   */
  static async getCurrentUser() {
    try {
      const {
        data: { user },
      } = await supabaseClient.auth.getUser();
      return user;
    } catch (error) {
      return null;
    }
  }
}

// ===== TASKS SERVICE =====
class TaskService {
  /**
   * Obtém tarefas do dia
   */
  static async getTodayTasks(elderlyId) {
    try {
      const today = new Date().toISOString().split('T')[0];

      const { data, error } = await supabaseClient
        .from('tasks')
        .select('*')
        .eq('elderly_id', elderlyId)
        .eq('scheduled_date', today)
        .eq('is_active', true)
        .order('scheduled_time', { ascending: true });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Erro ao obter tarefas:', error);
      return [];
    }
  }

  /**
   * Obtém todas as tarefas de um idoso
   */
  static async getAllTasks(elderlyId) {
    try {
      const { data, error } = await supabaseClient
        .from('tasks')
        .select('*')
        .eq('elderly_id', elderlyId)
        .eq('is_active', true)
        .order('scheduled_date', { ascending: false })
        .order('scheduled_time', { ascending: true });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Erro ao obter tarefas:', error);
      return [];
    }
  }

  /**
   * Cria nova tarefa
   */
  static async createTask(elderlyId, createdById, taskData) {
    try {
      const { data, error } = await supabaseClient.from('tasks').insert({
        elderly_id: elderlyId,
        created_by_id: createdById,
        title: taskData.title,
        description: taskData.description,
        category: taskData.category,
        scheduled_time: taskData.scheduled_time,
        scheduled_date: taskData.scheduled_date || new Date().toISOString().split('T')[0],
        reminder_minutes_before: taskData.reminder_minutes_before || 20,
        frequency: taskData.frequency || 'once',
        is_active: true,
      });

      if (error) throw error;

      // Registrar atividade
      await ActivityService.logActivity(elderlyId, createdById, 'task_created', 'task', data[0].id, `Tarefa criada: ${taskData.title}`);

      return data[0];
    } catch (error) {
      console.error('Erro ao criar tarefa:', error);
      return null;
    }
  }

  /**
   * Completa uma tarefa
   */
  static async completeTask(taskId, elderlyId, completedById) {
    try {
      const { data, error } = await supabaseClient
        .from('tasks')
        .update({
          is_completed: true,
          completed_at: new Date().toISOString(),
          completed_by_id: completedById,
        })
        .eq('id', taskId);

      if (error) throw error;

      // Registrar atividade
      const task = await supabaseClient
        .from('tasks')
        .select('title')
        .eq('id', taskId)
        .single();

      await ActivityService.logActivity(elderlyId, completedById, 'task_completed', 'task', taskId, `Tarefa concluída: ${task.data.title}`);

      return data[0];
    } catch (error) {
      console.error('Erro ao completar tarefa:', error);
      return null;
    }
  }

  /**
   * Deleta uma tarefa
   */
  static async deleteTask(taskId, elderlyId, deletedById) {
    try {
      // Obter info da tarefa antes de deletar
      const task = await supabaseClient
        .from('tasks')
        .select('title')
        .eq('id', taskId)
        .single();

      const { error } = await supabaseClient.from('tasks').delete().eq('id', taskId);

      if (error) throw error;

      // Registrar atividade
      await ActivityService.logActivity(elderlyId, deletedById, 'task_deleted', 'task', taskId, `Tarefa removida: ${task.data.title}`);

      return true;
    } catch (error) {
      console.error('Erro ao deletar tarefa:', error);
      return false;
    }
  }
}

// ===== HEALTH SERVICE =====
class HealthService {
  /**
   * Registra métrica de saúde
   */
  static async recordMetric(elderlyId, recordedById, metricType, value1, value2 = null, unit, notes = '') {
    try {
      const { data, error } = await supabaseClient.from('health_metrics').insert({
        elderly_id: elderlyId,
        recorded_by_id: recordedById,
        metric_type: metricType,
        value_1: value1,
        value_2: value2,
        unit,
        notes,
      });

      if (error) throw error;

      // Registrar atividade
      await ActivityService.logActivity(elderlyId, recordedById, 'health_metric_recorded', 'health_metric', data[0].id, `Métrica registrada: ${metricType}`);

      return data[0];
    } catch (error) {
      console.error('Erro ao registrar métrica:', error);
      return null;
    }
  }

  /**
   * Obtém últimas métricas
   */
  static async getLatestMetrics(elderlyId, limit = 10) {
    try {
      const { data, error } = await supabaseClient
        .from('health_metrics')
        .select('*')
        .eq('elderly_id', elderlyId)
        .order('recorded_at', { ascending: false })
        .limit(limit);

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Erro ao obter métricas:', error);
      return [];
    }
  }

  /**
   * Obtém perfil de saúde do idoso
   */
  static async getElderlyProfile(elderlyId) {
    try {
      const { data, error } = await supabaseClient
        .from('elderly_profiles')
        .select('*')
        .eq('user_id', elderlyId)
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Erro ao obter perfil:', error);
      return null;
    }
  }
}

// ===== APPOINTMENTS SERVICE =====
class AppointmentService {
  /**
   * Cria novo agendamento
   */
  static async createAppointment(elderlyId, appointmentData) {
    try {
      const { data, error } = await supabaseClient.from('medical_appointments').insert({
        elderly_id: elderlyId,
        doctor_name: appointmentData.doctor_name,
        specialty: appointmentData.specialty,
        appointment_date: appointmentData.appointment_date,
        appointment_time: appointmentData.appointment_time,
        location: appointmentData.location,
        notes: appointmentData.notes,
        status: 'scheduled',
      });

      if (error) throw error;
      return data[0];
    } catch (error) {
      console.error('Erro ao criar agendamento:', error);
      return null;
    }
  }

  /**
   * Obtém agendamentos próximos
   */
  static async getUpcomingAppointments(elderlyId) {
    try {
      const today = new Date().toISOString().split('T')[0];

      const { data, error } = await supabaseClient
        .from('medical_appointments')
        .select('*')
        .eq('elderly_id', elderlyId)
        .gte('appointment_date', today)
        .eq('status', 'scheduled')
        .order('appointment_date', { ascending: true });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Erro ao obter agendamentos:', error);
      return [];
    }
  }

  /**
   * Marca agendamento como concluído
   */
  static async completeAppointment(appointmentId) {
    try {
      const { data, error } = await supabaseClient
        .from('medical_appointments')
        .update({ status: 'completed' })
        .eq('id', appointmentId);

      if (error) throw error;
      return data[0];
    } catch (error) {
      console.error('Erro ao completar agendamento:', error);
      return null;
    }
  }
}

// ===== FAMILY SERVICE =====
class FamilyService {
  /**
   * Obtém familiares de um idoso
   */
  static async getFamilyMembers(elderlyId) {
    try {
      const { data, error } = await supabaseClient
        .from('family_members')
        .select('*')
        .eq('elderly_id', elderlyId)
        .order('name', { ascending: true });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Erro ao obter familiares:', error);
      return [];
    }
  }

  /**
   * Adiciona novo familiar
   */
  static async addFamilyMember(elderlyId, memberData) {
    try {
      const { data, error } = await supabaseClient.from('family_members').insert({
        elderly_id: elderlyId,
        name: memberData.name,
        relationship: memberData.relationship,
        whatsapp_phone: memberData.whatsapp_phone,
        email: memberData.email,
        is_emergency_contact: memberData.is_emergency_contact || false,
        notification_enabled: true,
      });

      if (error) throw error;
      return data[0];
    } catch (error) {
      console.error('Erro ao adicionar familiar:', error);
      return null;
    }
  }

  /**
   * Remove familiar
   */
  static async removeFamilyMember(familyMemberId) {
    try {
      const { error } = await supabaseClient.from('family_members').delete().eq('id', familyMemberId);

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Erro ao remover familiar:', error);
      return false;
    }
  }
}

// ===== WHATSAPP SERVICE =====
class WhatsAppService {
  /**
   * Registra mensagem WhatsApp enviada
   */
  static async logMessage(elderlyId, sentById, recipientPhone, recipientName, messageText, messageType = 'notification') {
    try {
      const { data, error } = await supabaseClient.from('whatsapp_messages').insert({
        elderly_id: elderlyId,
        sent_by_id: sentById,
        recipient_phone: recipientPhone,
        recipient_name: recipientName,
        message_text: messageText,
        message_type: messageType,
        delivery_status: 'sent',
      });

      if (error) throw error;
      return data[0];
    } catch (error) {
      console.error('Erro ao registrar mensagem:', error);
      return null;
    }
  }

  /**
   * Obtém histórico de mensagens
   */
  static async getMessageHistory(elderlyId, limit = 20) {
    try {
      const { data, error } = await supabaseClient
        .from('whatsapp_messages')
        .select('*')
        .eq('elderly_id', elderlyId)
        .order('sent_at', { ascending: false })
        .limit(limit);

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Erro ao obter histórico:', error);
      return [];
    }
  }

  /**
   * Envia mensagens para todos os familiares
   */
  static async notifyAllFamily(elderlyId, sentById, messageText, messageType = 'notification') {
    try {
      const familyMembers = await FamilyService.getFamilyMembers(elderlyId);
      const results = [];

      for (const member of familyMembers) {
        if (member.notification_enabled && member.whatsapp_phone) {
          const result = await this.logMessage(elderlyId, sentById, member.whatsapp_phone, member.name, messageText, messageType);
          results.push(result);

          // Aqui você integraria a chamada real para a API do WhatsApp
          // await sendViaWhatsAppAPI(member.whatsapp_phone, messageText);
        }
      }

      return results;
    } catch (error) {
      console.error('Erro ao notificar família:', error);
      return [];
    }
  }
}

// ===== ACTIVITY SERVICE =====
class ActivityService {
  /**
   * Registra atividade
   */
  static async logActivity(elderlyId, actionById, actionType, entityType, entityId, description, details = null) {
    try {
      const { data, error } = await supabaseClient.from('activity_logs').insert({
        elderly_id: elderlyId,
        action_by_id: actionById,
        action_type: actionType,
        entity_type: entityType,
        entity_id: entityId,
        description,
        details,
      });

      if (error) throw error;
      return data[0];
    } catch (error) {
      console.error('Erro ao registrar atividade:', error);
      return null;
    }
  }

  /**
   * Obtém histórico de atividades
   */
  static async getActivityLog(elderlyId, limit = 20) {
    try {
      const { data, error } = await supabaseClient
        .from('activity_logs')
        .select(
          `
          id,
          action_type,
          description,
          created_at,
          action_by:action_by_id(full_name)
        `
        )
        .eq('elderly_id', elderlyId)
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Erro ao obter histórico:', error);
      return [];
    }
  }
}

// ===== SOS SERVICE =====
class SOSService {
  /**
   * Dispara alerta SOS
   */
  static async triggerSOS(elderlyId, details = null) {
    try {
      const { data, error } = await supabaseClient.from('sos_alerts').insert({
        elderly_id: elderlyId,
        status: 'active',
        details,
      });

      if (error) throw error;

      // Notificar família via WhatsApp
      const currentUser = await AuthService.getCurrentUser();
      const message = `🚨 ALERTA DE EMERGÊNCIA! ${details || 'Pedido de socorro recebido'}. Verificar imediatamente!`;

      await WhatsAppService.notifyAllFamily(elderlyId, currentUser.id, message, 'sos');

      return data[0];
    } catch (error) {
      console.error('Erro ao disparar SOS:', error);
      return null;
    }
  }

  /**
   * Marca SOS como respondido
   */
  static async markSOSAsResponded(sosId, respondedById) {
    try {
      const { data, error } = await supabaseClient
        .from('sos_alerts')
        .update({
          status: 'responded',
          responded_by_id: respondedById,
          responded_at: new Date().toISOString(),
        })
        .eq('id', sosId);

      if (error) throw error;
      return data[0];
    } catch (error) {
      console.error('Erro ao responder SOS:', error);
      return null;
    }
  }
}

// ===== NOTIFICATIONS SERVICE =====
class NotificationService {
  /**
   * Cria notificação
   */
  static async createNotification(userId, elderlyId, title, message, notificationType = 'info', actionUrl = null) {
    try {
      const { data, error } = await supabaseClient.from('notifications').insert({
        user_id: userId,
        elderly_id: elderlyId,
        title,
        message,
        notification_type: notificationType,
        action_url: actionUrl,
        is_read: false,
      });

      if (error) throw error;
      return data[0];
    } catch (error) {
      console.error('Erro ao criar notificação:', error);
      return null;
    }
  }

  /**
   * Obtém notificações não lidas
   */
  static async getUnreadNotifications(userId) {
    try {
      const { data, error } = await supabaseClient
        .from('notifications')
        .select('*')
        .eq('user_id', userId)
        .eq('is_read', false)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Erro ao obter notificações:', error);
      return [];
    }
  }

  /**
   * Marca notificação como lida
   */
  static async markAsRead(notificationId) {
    try {
      const { data, error } = await supabaseClient
        .from('notifications')
        .update({
          is_read: true,
          read_at: new Date().toISOString(),
        })
        .eq('id', notificationId);

      if (error) throw error;
      return data[0];
    } catch (error) {
      console.error('Erro ao marcar como lida:', error);
      return null;
    }
  }
}

// ===== EXPORT SERVICES =====
const SupabaseServices = {
  AuthService,
  TaskService,
  HealthService,
  AppointmentService,
  FamilyService,
  WhatsAppService,
  ActivityService,
  SOSService,
  NotificationService,
  initSupabase,
};

// Inicializar ao carregar
if (typeof window !== 'undefined') {
  window.addEventListener('load', () => {
    if (window.supabase) {
      initSupabase();
    }
  });
}
