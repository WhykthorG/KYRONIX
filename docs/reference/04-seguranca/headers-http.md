# Headers de Segurança HTTP

## Visão Geral

O Nginx configura headers de segurança que são aplicados a todas as respostas.

**Arquivo**: `infra/nginx.conf`

## Headers Configurados

### X-Frame-Options

```nginx
add_header X-Frame-Options "SAMEORIGIN" always;
```

**Propósito**: Previne clickjacking. Impede que o site seja carregado em iframes de outros domínios.

**Valor**: `SAMEORIGIN` — permite iframes apenas do mesmo domínio.

---

### X-Content-Type-Options

```nginx
add_header X-Content-Type-Options "nosniff" always;
```

**Propósito**: Previne MIME type sniffing. O browser não vai "adivinhar" o tipo do conteúdo.

**Valor**: `nosniff` — browser deve respeitar o Content-Type declarado.

---

### Referrer-Policy

```nginx
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
```

**Propósito**: Controle de quanto da URL é enviada no header Referrer.

**Valor**: `strict-origin-when-cross-origin` — envia referrer completo para mesmo-origin, apenas origem para cross-origin.

---

### Cache-Control para SPA

```nginx
location / {
    try_files $uri $uri/ /index.html;
    add_header Cache-Control "no-cache, no-store, must-revalidate";
}
```

**Propósito**: SPA nunca deve ser cacheada pelo browser (conteúdo dinâmico).

---

### Cache para Assets Estáticos

```nginx
location /assets/ {
    expires 1y;
    add_header Cache-Control "public, immutable";
}
```

**Propósito**: Assets com hash no nome podem ser cacheados por 1 ano (imutáveis).

## Headers Não Configurados (Recomendados)

Os seguintes headers NÃO estão configurados atualmente mas seriam recomendados para endurecimento:

| Header | Valor Recomendado | Propósito |
|--------|-------------------|-----------|
| `Strict-Transport-Security` | `max-age=31536000; includeSubDomains` | Força HTTPS |
| `Content-Security-Policy` | `default-src 'self'; script-src 'self'` | Previne XSS |
| `Permissions-Policy` | `camera=(), microphone=()` | Restringe features |
| `X-XSS-Protection` | `1; mode=block` | XSS filter (legado) |

> Estes headers podem ser adicionados em atualizações futuras do `nginx.conf`.

## Verificação

```bash
# Verificar headers de segurança
curl -I https://seudominio.com

# Output esperado:
# X-Frame-Options: SAMEORIGIN
# X-Content-Type-Options: nosniff
# Referrer-Policy: strict-origin-when-cross-origin
```
