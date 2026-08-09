# Versionamento (CalVer)

## Visão Geral

O KYRONIX S.E.N.O usa **CalVer** (Calendar Versioning) no formato `YYYY.MM.PATCH`.

## Formato

```
YYYY.MM.PATCH
│    │  │
│    │  └── PATCH: Bugfix, correções, docs (0-999)
│    └───── MINOR: Features novas, melhorias (1-12 por ano)
└────────── YEAR: Ano da release
```

**Exemplo**: `2026.07.1` = Ano 2026, Mês Julho, Primeira release do mês.

## Regras de Incremento

| Tipo de Mudança | Incremento | Exemplo |
|-----------------|------------|---------|
| Bugfix | PATCH +1 | `2026.07.1` → `2026.07.2` |
| Security fix | PATCH +1 | `2026.07.2` → `2026.07.3` |
| Documentação | PATCH +1 | `2026.07.3` → `2026.07.4` |
| Nova feature | MINOR +1 | `2026.07.4` → `2026.08.1` |
| Breaking change | MINOR +1 | `2026.08.1` → `2026.09.1` |
| Migração de DB | MINOR +1 | `2026.09.1` → `2026.10.1` |

## Onde版本 É Definida

| Local | Arquivo |
|-------|---------|
| npm | `package.json` → `"version"` |
| Git | Tag `vYYYY.MM.PATCH` |
| Changelog | `CHANGELOG.md` |
| Docs | Pode ser mencionado em README |

## Comandos

```bash
# Ver versão atual
node -p "require('./package.json').version"

# Atualizar versão (manual)
# Editar package.json

# Criar tag
git tag v2026.07.2
git push origin v2026.07.2

# Listar tags
git tag -l "v*"
```

## Comparação com SemVer

| Aspecto | CalVer | SemVer |
|---------|--------|--------|
| Previsibilidade | Saber quando foi feito | Saber o impacto |
| Facilidade | Fácil de lembrar | Mais expressivo |
| Breaking changes | Pelo mês | Pelo major |
| Uso | Projetos com releases frequentes | Bibliotecas |
