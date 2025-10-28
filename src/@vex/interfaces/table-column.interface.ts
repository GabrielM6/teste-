type ColumnType = 'text' | 'button' | 'badge' | 'buttons';

export interface TableButton<T> {
  label?: string;
  icon?: string;
  tooltip?: string;
  class?: string; 
  show?: (row: T) => boolean;
  onClick: (row: T) => void;
}

export interface TableColumn<T> {
  label: string;
  property: string;
  type: 'text' | 'image' | 'badge' | 'progress' | 'checkbox' | 'button' | 'buttons' | 'date'; 
  visible?: boolean;
  cssClasses?: string[];
  action?: (row: T) => void;
  buttons?: TableButton<T>[];
}
