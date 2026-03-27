#!/bin/bash
# 🚨 SCRIPT: Remover arquivo de credenciais do Git History
# ─────────────────────────────────────────────────────────────────────────────
# 
# Este script remove credenciais_teste.md do repositório Git completamente,
# incluindo todo o histórico. Necessário ANTES de fazer push da aplicação.
#
# ⚠️ ATENÇÃO: Este processo é irreversível e afeta todo o repositório!

#!/bin/bash

echo "🔐 Removendo credenciais_teste.md do Git History..."
echo ""

# Verificar se arquivo existe localmente
if [ ! -f "credenciais_teste.md" ]; then
    echo "✓ Arquivo credenciais_teste.md não existe localmente (bom!)"
else
    echo "⚠️ Arquivo credenciais_teste.md ainda existe. Vou rodar o BFG..."
fi

# Opção 1: Usar BFG (RECOMENDADO - rápido)
if command -v bfg &> /dev/null; then
    echo "📦 BFG encontrado. Usando BFG para remover arquivo..."
    echo ""
    bfg --delete-files credenciais_teste.md
    echo ""
    echo "🧹 Limpando Git..."
    git reflog expire --expire=now --all
    git gc --aggressive --prune=now
    echo "✓ Histórico limpo!"
else
    # Opção 2: Usar git filter-branch (mais lento)
    echo "❌ BFG não instalado. Usando git filter-branch..."
    echo ""
    git filter-branch --tree-filter 'rm -f credenciais_teste.md' HEAD
    echo "✓ Filtro aplicado!"
fi

echo ""
echo "📋 Próximos passos:"
echo "1. Revisar que o arquivo não está mais no histórico:"
echo "   git log --name-status --pretty=format: | sort -u | grep credenciais"
echo ""
echo "2. Se usar força push (apenas se compartilhado ANTES):"
echo "   git push --force-with-lease"
echo ""
echo "3. Avisar todos os colaboradores para fazer:"
echo "   git pull --rebase"
echo ""
echo "✅ FEITO! O arquivo foi removido permanentemente do histórico."
