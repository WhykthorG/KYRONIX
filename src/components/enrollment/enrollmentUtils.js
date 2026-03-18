// Re-exports de @/lib/validators para compatibilidade com imports existentes
export {
  validateCPF,
  formatCPF,
  formatPhone,
  validatePhone,
  formatCEP,
  validateCEP,
  validateDate,
  formatDateInput,
  toISODate,
  generateRA,
  BRAZIL_STATES,
  ENTRY_PERIODS,
} from '@/lib/validators';

// validateGmail permanece aqui (específico da matrícula)
export function validateGmail(email) {
  return /^[a-zA-Z0-9._%+\-]+@gmail\.com$/.test(String(email).trim());
}
