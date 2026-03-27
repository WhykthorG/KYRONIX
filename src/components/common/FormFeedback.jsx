/**
 * src/components/common/FormFeedback.jsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Componentes de feedback visual para formulários com estado de loading/success/error.
 * 
 * Uso:
 *   <FormFeedback
 *     isLoading={isLoading}
 *     error={error}
 *     success={success}
 *     successMessage="Salvo com sucesso!"
 *   />
 */

import React from 'react';
import { AlertCircle, CheckCircle, Loader2, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * Exibe estado de loading/success/error em um box compacto
 */
export function FormFeedback({
  isLoading = false,
  error = null,
  success = false,
  successMessage = 'Operação realizada com sucesso!',
  className = '',
}) {
  if (isLoading) {
    return (
      <div className={cn('flex items-center gap-2 px-4 py-3 rounded-lg bg-blue-50 border border-blue-200 text-blue-700 text-sm', className)}>
        <Loader2 className="w-4 h-4 animate-spin" />
        <span>Processando...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className={cn('flex items-start gap-2 px-4 py-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm', className)}>
        <XCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
        <div>
          <p className="font-semibold">Erro!</p>
          <p className="text-xs mt-1">{error}</p>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className={cn('flex items-center gap-2 px-4 py-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm', className)}>
        <CheckCircle className="w-4 h-4" />
        <span>{successMessage}</span>
      </div>
    );
  }

  return null;
}

/**
 * Botão com feedback de loading
 */
export function SubmitButton({
  isLoading = false,
  error = null,
  success = false,
  children = 'Salvar',
  successText = 'Salvo!',
  loadingText = 'Salvando...',
  className = '',
  variant = 'default',
  ...props
}) {
  return (
    <button
      type="submit"
      disabled={isLoading || success}
      className={cn(
        'inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg font-medium transition-all',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        // Variantes
        variant === 'default' && 'bg-indigo-600 text-white hover:bg-indigo-700 disabled:bg-indigo-600',
        variant === 'outline' && 'border border-slate-300 text-slate-900 hover:bg-slate-50 disabled:bg-slate-100',
        // Estados
        success && '!bg-emerald-600 !text-white',
        error && '!bg-red-100 !text-red-700',
        className
      )}
      {...props}
    >
      {isLoading ? (
        <>
          <Loader2 className="w-4 h-4 animate-spin" />
          {loadingText}
        </>
      ) : success ? (
        <>
          <CheckCircle className="w-4 h-4" />
          {successText}
        </>
      ) : (
        children
      )}
    </button>
  );
}

/**
 * Alert widget para feedback inline
 */
export function FormAlert({
  type = 'error',
  title = '',
  message = '',
  onDismiss = null,
  className = '',
}) {
  const variants = {
    error: {
      bg: 'bg-red-50',
      border: 'border-red-200',
      text: 'text-red-900',
      icon: XCircle,
      iconColor: 'text-red-500',
    },
    success: {
      bg: 'bg-emerald-50',
      border: 'border-emerald-200',
      text: 'text-emerald-900',
      icon: CheckCircle,
      iconColor: 'text-emerald-500',
    },
    warning: {
      bg: 'bg-amber-50',
      border: 'border-amber-200',
      text: 'text-amber-900',
      icon: AlertCircle,
      iconColor: 'text-amber-500',
    },
    info: {
      bg: 'bg-blue-50',
      border: 'border-blue-200',
      text: 'text-blue-900',
      icon: AlertCircle,
      iconColor: 'text-blue-500',
    },
  };

  const variant = variants[type] || variants.error;
  const Icon = variant.icon;

  return (
    <div
      className={cn(
        'flex items-start gap-3 px-4 py-3 rounded-lg border',
        variant.bg,
        variant.border,
        variant.text,
        className
      )}
    >
      <Icon className={cn('w-5 h-5 mt-0.5 flex-shrink-0', variant.iconColor)} />
      <div className="flex-1 text-sm">
        {title && <p className="font-semibold">{title}</p>}
        {message && <p className={title ? 'mt-1 text-xs' : ''}>{message}</p>}
      </div>
      {onDismiss && (
        <button
          onClick={onDismiss}
          className="text-lg hover:opacity-70"
        >
          ×
        </button>
      )}
    </div>
  );
}

/**
 * Skeleton loader para placeholder enquanto carrega
 */
export function FormSkeleton({ fields = 3, className = '' }) {
  return (
    <div className={cn('space-y-4', className)}>
      {Array.from({ length: fields }).map((_, i) => (
        <div key={i} className="space-y-1.5">
          <div className="h-4 bg-slate-200 rounded w-1/3 animate-pulse" />
          <div className="h-10 bg-slate-100 rounded animate-pulse" />
        </div>
      ))}
    </div>
  );
}
