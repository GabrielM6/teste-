export interface ConfirmData {
  title?: string;
  message?: string;
  confirmText?: string; // padrão: "Excluir"
  cancelText?: string;  // padrão: "Cancelar"
  icon?: string;        // ex: "delete", "block"
  color?: 'primary' | 'accent' | 'warn'; // padrão: 'warn'
}