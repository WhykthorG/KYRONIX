# Processo de Deploy

## Visão Geral

O KYRONIX S.E.N.O usa CalVer (Calendar Versioning): `YYYY.MM.PATCH`.

## Versionamento

| Componente | Formato | Exemplo |
|------------|---------|---------|
| Versão | `YYYY.MM.PATCH` | `2026.07.1` |
| Tag Git | `vYYYY.MM.PATCH` | `v2026.07.1` |

### Regras

- **PATCH** (+1): Bugfix, correção de segurança, docs
- **MINOR** (+1 no mês): Nova feature, melhoria significativa
- **MAJOR** (novo mês): Breaking changes, migração de banco

## Fluxo de Deploy

### 1. Preparar

```bash
# Atualizar versão no package.json
# package.json: "version": "2026.07.2"

# Atualizar CHANGELOG.md
# Adicionar entrada para a nova versão
```

### 2. Testar

```bash
# Rodar todos os testes
npm run test
npm run cypress:run

# Build de produção
npm run build

# Verificar sem warnings
npm run lint
```

### 3. Commit e Tag

```bash
git add -A
git commit -m "release: v2026.07.2"
git tag v2026.07.2
git push origin main --tags
```

### 4. Deploy

| Plataforma | Comando |
|------------|---------|
| Vercel | `vercel --prod` (ou auto-deploy via Git) |
| Netlify | `netlify deploy --prod` (ou auto-deploy via Git) |
| Docker | `docker compose up -d --build` |

### 5. Verificar

```bash
# Verificar deploy
curl -I https://seudominio.com

# Verificar API
curl https://seudominio.com/api/security/me/profile

# Verificar logs de erro
# Supabase Dashboard → observability_logs
```

## Rollback

### Vercel/Netlify

```bash
# Reverter para deploy anterior
vercel rollback    # Vercel
# ou
netlify rollback   # Netlify
```

### Docker

```bash
# Reverter para tag anterior
git checkout v2026.07.1
docker compose up -d --build
```

## Changelog

Manter `CHANGELOG.md` atualizado seguindo formato [Keep a Changelog](https://keepachangelog.com/):

```markdown
## [2026.07.2] - 2026-07-25

### Added
- Novo módulo de certificados

### Fixed
- Correção no cálculo de média bimestral

### Security
- Atualização de dependência com vulnerabilidade
```
