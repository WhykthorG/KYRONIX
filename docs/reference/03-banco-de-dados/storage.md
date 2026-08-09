# Storage — Bucket e Políticas

## Visão Geral

O projeto usa Supabase Storage com um bucket privado para armazenamento de arquivos.

## Bucket

| Propriedade | Valor |
|-------------|-------|
| Nome | `project-wg-files` |
| Público | `false` (privado) |
| Tamanho máximo por arquivo | Configurável no Supabase Dashboard |
| Tipos permitidos | Validação por path prefix + MIME type |

## Estrutura de Paths

```
project-wg-files/
├── attachments/                    # Documentos de alunos
│   └── {student-uuid}/
│       ├── documento.pdf
│       └── foto.jpg
├── submissions/                    # Entregas de tarefas
│   └── {user-uuid}/
│       ├── trabalho.docx
│       └── anexo.zip
├── diary/                          # Diário de classe
│   └── {teacher-uuid}/
│       └── aula-2026-07-25.pdf
├── chat-voice/                     # Áudio do chat
│   └── direct/
│       └── {email}/
│           └── audio-2026-07-25.webm
├── chat-recordings/                # Gravações de chamadas
│   └── recordings/
│       └── {session-uuid}/
│           └── recording.webm
└── enrollment-files/               # Arquivos de matrícula
    └── {student-uuid}/
        └── comprovante.pdf
```

## Validação de Path

Duas funções SQL validam caminhos de armazenamento:

### `storage_extract_known_path`

Extrai e valida o prefixo conhecido de um path de storage.

```sql
-- Retorna: 'attachments', 'submissions', 'diary', etc.
-- Retorna NULL se o path não for reconhecido
SELECT storage_extract_known_path('attachments/uuid/file.pdf');
-- Resultado: 'attachments'
```

### `storage_file_array_is_valid`

Valida que um array de referências de arquivo está em paths permitidos.

```sql
-- Usada para validar attachments em mensagens e submissions
SELECT storage_file_array_is_valid('[
  {"path": "attachments/uuid/doc.pdf", "bucket": "project-wg-files"}
]');
-- Resultado: true
```

## Políticas RLS do Storage

### Staff (Professor, Coordenador, Secretário, Administrador)

```sql
-- Gerencia arquivos de attachments, diary e enrollment
CREATE POLICY staff_manage_school_files ON storage.objects
FOR ALL USING (
  bucket_id = 'project-wg-files'
  AND (
    (storage_extract_known_path(name) = 'attachments')
    OR (storage_extract_known_path(name) = 'diary')
    OR (storage_extract_known_path(name) = 'enrollment-files')
  )
  AND auth_profile_type() IN ('professor', 'coordenador', 'secretario', 'administrador')
);
```

### Alunos

```sql
-- Alunos leem/gravam apenas em seu diretório de submissions
CREATE POLICY student_submissions ON storage.objects
FOR ALL USING (
  bucket_id = 'project-wg-files'
  AND storage_extract_known_path(name) = 'submissions'
  AND (string_to_array(name, '/'))[2] = auth.uid()::text
);
```

### Chat (Todos os perfis autenticados)

```sql
-- Áudio do chat
CREATE POLICY chat_voice_files ON storage.objects
FOR ALL USING (
  bucket_id = 'project-wg-files'
  AND storage_extract_known_path(name) = 'chat-voice'
);

-- Gravações de chamadas
CREATE POLICY chat_recording_files ON storage.objects
FOR ALL USING (
  bucket_id = 'project-wg-files'
  AND storage_extract_known_path(name) = 'chat-recordings'
);
```

## Validação de MIME Types

O backend valida tipos MIME antes de permitir uploads:

### Tipos Permitidos
- `application/pdf`
- `image/jpeg`, `image/png`, `image/gif`, `image/webp`
- `application/msword`, `application/vnd.openxmlformats-officedocument.*`
- `text/plain`, `text/csv`
- `audio/webm`, `audio/ogg` (chat)
- `video/mp4`, `video/webm` (chat)

### Tipos Bloqueados
- `application/x-executable`, `application/x-msdownload`
- `application/x-sh`, `application/x-bat`
- `application/x-php`, `application/x-perl`
- Qualquer extensão `.exe`, `.bat`, `.sh`, `.php`

### Validação de Filename
- Rejeita filenames com path traversal (`../`, `..\\`)
- Rejeita filenames com caracteres especiais perigosos
- Normaliza para lowercase
