-- ============================================================
-- V004__schema_communication.sql
-- Communication & Notification Domain: Chat Conversations, Messages, Calls & Notifications
-- Target: MySQL 8.0+
-- ============================================================

-- 1. CHAT CONVERSATIONS (Conversas)
CREATE TABLE IF NOT EXISTS chat_conversations (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  tenant_id CHAR(36) NOT NULL DEFAULT '00000000-0000-0000-0000-000000000001',
  title VARCHAR(255) NULL,
  type VARCHAR(50) NOT NULL DEFAULT 'direct',
  created_by CHAR(36) NOT NULL,
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  CONSTRAINT fk_chat_conversations_creator FOREIGN KEY (created_by) REFERENCES user_profiles(id) ON DELETE CASCADE,
  CONSTRAINT chk_chat_conversations_type CHECK (type IN ('direct','group','academic'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. CHAT PARTICIPANTS (Participantes)
CREATE TABLE IF NOT EXISTS chat_participants (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  conversation_id CHAR(36) NOT NULL,
  user_id CHAR(36) NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'member',
  joined_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  CONSTRAINT uk_chat_participants_conv_user UNIQUE (conversation_id, user_id),
  CONSTRAINT fk_chat_participants_conv FOREIGN KEY (conversation_id) REFERENCES chat_conversations(id) ON DELETE CASCADE,
  CONSTRAINT fk_chat_participants_user FOREIGN KEY (user_id) REFERENCES user_profiles(id) ON DELETE CASCADE,
  CONSTRAINT chk_chat_participants_role CHECK (role IN ('member','admin'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. CHAT MESSAGES (Mensagens)
CREATE TABLE IF NOT EXISTS chat_messages (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  conversation_id CHAR(36) NOT NULL,
  sender_id CHAR(36) NOT NULL,
  content TEXT NOT NULL,
  message_type VARCHAR(50) NOT NULL DEFAULT 'text',
  is_edited BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  CONSTRAINT fk_chat_messages_conv FOREIGN KEY (conversation_id) REFERENCES chat_conversations(id) ON DELETE CASCADE,
  CONSTRAINT fk_chat_messages_sender FOREIGN KEY (sender_id) REFERENCES user_profiles(id) ON DELETE CASCADE,
  CONSTRAINT chk_chat_messages_type CHECK (message_type IN ('text','image','file','audio','call_notification'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Normalização de Mídias de Chat (1:N)
CREATE TABLE IF NOT EXISTS chat_media (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  message_id CHAR(36) NOT NULL,
  media_url TEXT NOT NULL,
  media_type VARCHAR(50) NOT NULL DEFAULT 'file',
  file_name VARCHAR(255) NULL,
  file_size BIGINT UNSIGNED NULL,
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  CONSTRAINT fk_chat_media_message FOREIGN KEY (message_id) REFERENCES chat_messages(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. CHAT ACADEMIC GROUPS (Vínculo de Grupo com Turma/Disciplina)
CREATE TABLE IF NOT EXISTS chat_academic_groups (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  conversation_id CHAR(36) NOT NULL,
  class_id CHAR(36) NULL,
  subject_id CHAR(36) NULL,
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  CONSTRAINT uk_chat_academic_conv UNIQUE (conversation_id),
  CONSTRAINT fk_chat_academic_conv FOREIGN KEY (conversation_id) REFERENCES chat_conversations(id) ON DELETE CASCADE,
  CONSTRAINT fk_chat_academic_class FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE,
  CONSTRAINT fk_chat_academic_subject FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. CHAT CALLS (Chamadas de Voz/Vídeo)
CREATE TABLE IF NOT EXISTS chat_calls (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  conversation_id CHAR(36) NOT NULL,
  host_id CHAR(36) NOT NULL,
  call_type VARCHAR(50) NOT NULL DEFAULT 'video',
  status VARCHAR(50) NOT NULL DEFAULT 'ongoing',
  started_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  ended_at TIMESTAMP(6) NULL,
  CONSTRAINT fk_chat_calls_conv FOREIGN KEY (conversation_id) REFERENCES chat_conversations(id) ON DELETE CASCADE,
  CONSTRAINT fk_chat_calls_host FOREIGN KEY (host_id) REFERENCES user_profiles(id) ON DELETE CASCADE,
  CONSTRAINT chk_chat_calls_type CHECK (call_type IN ('audio','video')),
  CONSTRAINT chk_chat_calls_status CHECK (status IN ('ongoing','ended','missed'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. CHAT CALL PARTICIPANTS (Participantes da Chamada)
CREATE TABLE IF NOT EXISTS chat_call_participants (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  call_id CHAR(36) NOT NULL,
  user_id CHAR(36) NOT NULL,
  joined_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  left_at TIMESTAMP(6) NULL,
  CONSTRAINT uk_chat_call_part UNIQUE (call_id, user_id),
  CONSTRAINT fk_chat_call_part_call FOREIGN KEY (call_id) REFERENCES chat_calls(id) ON DELETE CASCADE,
  CONSTRAINT fk_chat_call_part_user FOREIGN KEY (user_id) REFERENCES user_profiles(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. NOTIFICATIONS (Notificações do Sistema)
CREATE TABLE IF NOT EXISTS notifications (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  tenant_id CHAR(36) NOT NULL DEFAULT '00000000-0000-0000-0000-000000000001',
  user_id CHAR(36) NOT NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  type VARCHAR(50) NOT NULL DEFAULT 'info',
  read_at TIMESTAMP(6) NULL,
  payload JSON NULL,
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  CONSTRAINT fk_notifications_user FOREIGN KEY (user_id) REFERENCES user_profiles(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ÍNDICES DE COMUNICAÇÃO
CREATE INDEX idx_chat_conversations_tenant ON chat_conversations(tenant_id);
CREATE INDEX idx_chat_participants_conv ON chat_participants(conversation_id);
CREATE INDEX idx_chat_participants_user ON chat_participants(user_id);
CREATE INDEX idx_chat_messages_conv ON chat_messages(conversation_id);
CREATE INDEX idx_chat_messages_sender ON chat_messages(sender_id);
CREATE INDEX idx_chat_media_message ON chat_media(message_id);
CREATE INDEX idx_chat_calls_conv ON chat_calls(conversation_id);
CREATE INDEX idx_notifications_tenant ON notifications(tenant_id);
CREATE INDEX idx_notifications_user ON notifications(user_id);
