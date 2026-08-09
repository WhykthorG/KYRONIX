# Uploads — Validação MIME e Segurança

## Visão Geral

O sistema valida uploads em múltiplas camadas: MIME type, filename, path e tamanho.

## Validação de MIME Type

### Tipos Permitidos

| Categoria | MIME Types |
|-----------|------------|
| Documentos | `application/pdf`, `text/plain`, `text/csv` |
| Word | `application/msword`, `application/vnd.openxmlformats-officedocument.wordprocessingml.document` |
| Excel | `application/vnd.ms-excel`, `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet` |
| Imagens | `image/jpeg`, `image/png`, `image/gif`, `image/webp` |
| Áudio (chat) | `audio/webm`, `audio/ogg` |
| Vídeo (chat) | `video/mp4`, `video/webm` |

### Tipos Bloqueados (Perigosos)

| Categoria | MIME Types |
|-----------|------------|
| Executáveis | `application/x-executable`, `application/x-msdownload` |
| Scripts | `application/x-sh`, `application/x-bat`, `application/x-php`, `application/x-perl` |
| Arquivos compactados perigosos | `application/x-bzip2` com extensão `.exe` |

### Implementação

```javascript
const DANGEROUS_MIME_TYPES = [
  'application/x-executable',
  'application/x-msdownload',
  'application/x-sh',
  'application/x-bat',
  'application/x-php',
  'application/x-perl'
];

const DANGEROUS_EXTENSIONS = [
  '.exe', '.bat', '.sh', '.php', '.pl', '.cgi', '.com', '.scr', '.msi'
];

function isMimeTypeAllowed(mimeType, filename) {
  if (DANGEROUS_MIME_TYPES.includes(mimeType)) return false;
  const ext = path.extname(filename).toLowerCase();
  if (DANGEROUS_EXTENSIONS.includes(ext)) return false;
  return true;
}
```

## Validação de Filename

- Rejeita filenames com path traversal (`../`, `..\\`)
- Rejeita caracteres especiais perigosos
- Normaliza para lowercase
- Remove caracteres de controle

## Validação de Path

As funções SQL `storage_extract_known_path` e `storage_file_array_is_valid` validam que os paths estão dentro dos prefixos permitidos:

```
✅ attachments/uuid/file.pdf
✅ submissions/uuid/file.docx
✅ diary/uuid/file.pdf
✅ chat-voice/direct/email/audio.webm
❌ ../../etc/passwd
❌ ../other-bucket/file
```

## Tamanhos

| Contexto | Limite |
|----------|--------|
| Documentos de aluno | Configurável no Supabase Dashboard |
| Entregas de tarefas | Configurável |
| Áudio do chat | Configurável |
| Gravações de chamada | Configurável |
| Fotos de perfil | Configurável |

## RLS do Storage

Políticas RLS garantem que cada perfil só acessa seus paths:

| Perfil | Paths Acessíveis |
|--------|------------------|
| Staff | `attachments/`, `diary/`, `enrollment-files/` |
| Alunos | `submissions/{uid}/` |
| Chat | `chat-voice/`, `chat-recordings/` |

## Erros Comuns

| Erro | Causa | Solução |
|------|-------|---------|
| `MIME type not allowed` | Tentativa de upload de executável | Usar tipo permitido |
| `Path not in allowed prefixes` | Path traversal detectado | Usar path válido |
| `File too large` | Arquivo excede limite | Reduzir tamanho |
| `Invalid filename` | Caracteres perigosos no nome | Renomear arquivo |
