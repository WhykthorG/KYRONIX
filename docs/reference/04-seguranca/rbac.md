# RBAC — Matriz de 72 Permissões

## Visão Geral

O sistema usa Role-Based Access Control com 72 permissões granulares e 6 perfis de usuário.

**Arquivo fonte**: `shared/src/contracts/access.js`

## Perfis de Usuário

| Perfil | Descrição | Nível |
|--------|-----------|-------|
| `aluno` | Estudante | Mais restrito |
| `responsavel` | Responsável pelo aluno | Portal dedicado |
| `professor` | Docente | Acadêmico |
| `secretario` | Secretário | Administrativo |
| `coordenador` | Coordenador | Gerencial |
| `administrador` | Administrador | Total |

## Matriz de Permissões por Perfil

### Dashboard
| Permissão | aluno | responsavel | professor | secretario | coordenador | administrador |
|-----------|-------|-------------|-----------|------------|-------------|---------------|
| `DASHBOARD_VIEW` | - | - | - | ✅ | ✅ | ✅ |

### Alunos
| Permissão | aluno | responsavel | professor | secretario | coordenador | administrador |
|-----------|-------|-------------|-----------|------------|-------------|---------------|
| `STUDENTS_READ` | - | - | ✅ | ✅ | ✅ | ✅ |
| `STUDENTS_READ_SELF` | ✅ | - | - | - | - | - |
| `STUDENTS_WRITE` | - | - | - | ✅ | ✅ | ✅ |

### Professores
| Permissão | aluno | responsavel | professor | secretario | coordenador | administrador |
|-----------|-------|-------------|-----------|------------|-------------|---------------|
| `TEACHERS_READ` | - | - | ✅ | ✅ | ✅ | ✅ |
| `TEACHERS_WRITE` | - | - | - | - | ✅ | ✅ |

### Turmas
| Permissão | aluno | responsavel | professor | secretario | coordenador | administrador |
|-----------|-------|-------------|-----------|------------|-------------|---------------|
| `CLASSES_READ` | - | - | ✅ | ✅ | ✅ | ✅ |
| `CLASSES_WRITE` | - | - | - | - | ✅ | ✅ |

### Disciplinas
| Permissão | aluno | responsavel | professor | secretario | coordenador | administrador |
|-----------|-------|-------------|-----------|------------|-------------|---------------|
| `SUBJECTS_READ` | - | - | ✅ | ✅ | ✅ | ✅ |
| `SUBJECTS_WRITE` | - | - | - | - | ✅ | ✅ |

### Notas
| Permissão | aluno | responsavel | professor | secretario | coordenador | administrador |
|-----------|-------|-------------|-----------|------------|-------------|---------------|
| `GRADES_READ` | ✅* | ✅* | ✅ | ✅ | ✅ | ✅ |
| `GRADES_WRITE` | - | - | ✅ | ✅ | ✅ | ✅ |

*Aluno: apenas próprias notas. Responsável: apenas notas dos filhos.

### Presença
| Permissão | aluno | responsavel | professor | secretario | coordenador | administrador |
|-----------|-------|-------------|-----------|------------|-------------|---------------|
| `ATTENDANCE_READ` | ✅* | ✅* | ✅ | ✅ | ✅ | ✅ |
| `ATTENDANCE_WRITE` | - | - | ✅ | ✅ | ✅ | ✅ |

### Tarefas
| Permissão | aluno | responsavel | professor | secretario | coordenador | administrador |
|-----------|-------|-------------|-----------|------------|-------------|---------------|
| `ASSIGNMENTS_READ` | ✅ | - | ✅ | ✅ | ✅ | ✅ |
| `ASSIGNMENTS_WRITE` | - | - | ✅ | ✅ | ✅ | ✅ |

### Matrículas
| Permissão | aluno | responsavel | professor | secretario | coordenador | administrador |
|-----------|-------|-------------|-----------|------------|-------------|---------------|
| `ENROLLMENTS_MANAGE` | - | - | - | ✅ | ✅ | ✅ |

### Usuários
| Permissão | aluno | responsavel | professor | secretario | coordenador | administrador |
|-----------|-------|-------------|-----------|------------|-------------|---------------|
| `USERS_MANAGE` | - | - | - | - | ✅ | ✅ |
| `USERS_MANAGE_ADMINISTRATIVE` | - | - | - | - | ✅ | ✅ |

### Mensagens
| Permissão | aluno | responsavel | professor | secretario | coordenador | administrador |
|-----------|-------|-------------|-----------|------------|-------------|---------------|
| `MESSAGES_WRITE` | - | - | ✅ | ✅ | ✅ | ✅ |
| `MESSAGES_WRITE_OWN_CLASS` | ✅ | - | - | - | - | - |

### Chat e Chamadas
| Permissão | aluno | responsavel | professor | secretario | coordenador | administrador |
|-----------|-------|-------------|-----------|------------|-------------|---------------|
| `DIRECT_CHAT_USE` | - | - | ✅ | ✅ | ✅ | ✅ |
| `CALLS_USE` | - | - | ✅ | ✅ | ✅ | ✅ |

### Horários
| Permissão | aluno | responsavel | professor | secretario | coordenador | administrador |
|-----------|-------|-------------|-----------|------------|-------------|---------------|
| `SCHEDULES_MANAGE` | - | - | - | ✅ | ✅ | ✅ |
| `SCHEDULES_RESPOND` | - | - | ✅ | - | - | - |
| `SCHEDULES_PUBLISH` | - | - | - | - | ✅ | ✅ |
| `SCHEDULES_AUDIT` | - | - | - | - | ✅ | ✅ |
| `SCHEDULES_VIEW` | - | - | ✅ | ✅ | ✅ | ✅ |

### Estágios
| Permissão | aluno | responsavel | professor | secretario | coordenador | administrador |
|-----------|-------|-------------|-----------|------------|-------------|---------------|
| `INTERNSHIPS_READ` | ✅* | - | ✅ | ✅ | ✅ | ✅ |
| `INTERNSHIPS_WRITE` | - | - | ✅ | ✅ | ✅ | ✅ |
| `INTERNSHIP_COMPANIES_READ` | - | - | ✅ | ✅ | ✅ | ✅ |
| `INTERNSHIP_COMPANIES_WRITE` | - | - | - | ✅ | ✅ | ✅ |

### TCC
| Permissão | aluno | responsavel | professor | secretario | coordenador | administrador |
|-----------|-------|-------------|-----------|------------|-------------|---------------|
| `TCC_READ` | ✅* | - | ✅ | ✅ | ✅ | ✅ |
| `TCC_WRITE` | - | - | ✅ | ✅ | ✅ | ✅ |

### Laboratórios
| Permissão | aluno | responsavel | professor | secretario | coordenador | administrador |
|-----------|-------|-------------|-----------|------------|-------------|---------------|
| `LABORATORIES_READ` | - | - | ✅ | ✅ | ✅ | ✅ |
| `LABORATORIES_WRITE` | - | - | - | ✅ | ✅ | ✅ |

### Cursos e Certificados
| Permissão | aluno | responsavel | professor | secretario | coordenador | administrador |
|-----------|-------|-------------|-----------|------------|-------------|---------------|
| `COURSES_READ` | - | - | ✅ | ✅ | ✅ | ✅ |
| `COURSES_WRITE` | - | - | - | ✅ | ✅ | ✅ |
| `CERTIFICATES_READ` | ✅* | - | ✅ | ✅ | ✅ | ✅ |
| `CERTIFICATES_WRITE` | - | - | - | ✅ | ✅ | ✅ |

### Biblioteca
| Permissão | aluno | responsavel | professor | secretario | coordenador | administrador |
|-----------|-------|-------------|-----------|------------|-------------|---------------|
| `LIBRARY_READ` | ✅ | - | ✅ | ✅ | ✅ | ✅ |
| `LIBRARY_WRITE` | - | - | - | ✅ | ✅ | ✅ |

### Sistema
| Permissão | aluno | responsavel | professor | secretario | coordenador | administrador |
|-----------|-------|-------------|-----------|------------|-------------|---------------|
| `SYSTEM_EXPORT` | - | - | - | - | - | ✅ |
| `AUDIT_READ` | - | - | - | - | ✅ | ✅ |

### Configurações
| Permissão | aluno | responsavel | professor | secretario | coordenador | administrador |
|-----------|-------|-------------|-----------|------------|-------------|---------------|
| `SETTINGS_READ` | - | - | - | ✅ | ✅ | ✅ |
| `SETTINGS_WRITE` | - | - | - | ✅ | ✅ | ✅ |

### Relatórios
| Permissão | aluno | responsavel | professor | secretario | coordenador | administrador |
|-----------|-------|-------------|-----------|------------|-------------|---------------|
| `REPORTS_VIEW` | - | - | ✅ | ✅ | ✅ | ✅ |

### Ocorrências
| Permissão | aluno | responsavel | professor | secretario | coordenador | administrador |
|-----------|-------|-------------|-----------|------------|-------------|---------------|
| `OCCURRENCES_READ` | ✅* | ✅* | ✅ | ✅ | ✅ | ✅ |
| `OCCURRENCES_WRITE` | - | - | ✅ | ✅ | ✅ | ✅ |

### Diário de Classe
| Permissão | aluno | responsavel | professor | secretario | coordenador | administrador |
|-----------|-------|-------------|-----------|------------|-------------|---------------|
| `DIARY_READ` | - | - | ✅ | ✅ | ✅ | ✅ |
| `DIARY_WRITE` | - | - | ✅ | - | - | - |

### Metas
| Permissão | aluno | responsavel | professor | secretario | coordenador | administrador |
|-----------|-------|-------------|-----------|------------|-------------|---------------|
| `GOALS_READ` | ✅ | ✅* | ✅ | ✅ | ✅ | ✅ |
| `GOALS_WRITE` | ✅* | - | ✅ | ✅ | ✅ | ✅ |

*Escopo self-only ou children-only

## Hierarquia Administrativa

```
administrador > coordenador > secretario
```

- Apenas `coordenador` e `administrador` podem criar perfis administrativos
- `coordenador` NÃO pode gerenciar `administrador`
- `administrador` pode gerenciar (incluindo excluir) qualquer perfil
- Usuários não podem operar em suas próprias contas (auto-operação bloqueada)

## Funções de Verificação

```javascript
// Verificação de permissão
hasPermission(profileType, 'GRADES_WRITE') // true para professor+
hasAnyPermission(profileType, ['STUDENTS_READ', 'STUDENTS_WRITE'])

// Acesso a páginas
canAccessPage('professor', '/grades') // true
canAccessPage('aluno', '/users') // false

// Helpers específicos
canWriteStudents(profileType) // secretario+
canWriteTeachers(profileType) // coordenador+
canManageUsers(profileType) // coordenador+
canExportSystemData(profileType) // administrador only
canUseDirectChat(profileType) // professor+
```
