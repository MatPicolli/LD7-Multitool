import type * as React from 'react';

export type IconName =
  | 'play' | 'pause' | 'stop' | 'back' | 'rewind' | 'forward'
  | 'download' | 'upload' | 'chevron-right' | 'chevron-down' | 'chevron-up' | 'chevrons-right'
  | 'pin' | 'star' | 'lock' | 'power' | 'music' | 'moon' | 'dot' | 'search' | 'plus' | 'minus'
  | 'check' | 'x' | 'info' | 'alert' | 'home' | 'user' | 'bell' | 'heart' | 'settings';

export interface IconProps { name: IconName; size?: number | string; label?: string; className?: string }
export declare function Icon(props: IconProps): React.ReactElement | null;

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** primary: gradiente de ação · soft: relevo neutro · danger: recusa */
  variant?: 'primary' | 'soft' | 'danger';
  size?: 'md' | 'sm';
  icon?: IconName;
  iconPosition?: 'start' | 'end';
}
export declare function Button(props: ButtonProps): React.ReactElement;

export interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon: IconName;
  /** Nome acessível (obrigatório: o botão não tem texto). */
  label: string;
  /** Liga aria-pressed e acende o ícone em accent. */
  active?: boolean;
  size?: 'md' | 'sm';
}
export declare function IconButton(props: IconButtonProps): React.ReactElement;

export interface KeyTileProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label: React.ReactNode;
  /** Sinal pequeno abaixo do rótulo (ex.: "+" em VOL). Decorativo: inclua o sentido em aria-label. */
  sub?: React.ReactNode;
  variant?: 'filled' | 'outline';
}
export declare function KeyTile(props: KeyTileProps): React.ReactElement;

export interface RoundActionProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon: IconName;
  label?: string;
  /** Anel accent interno. */
  ring?: boolean;
  tone?: 'accent' | 'neutral';
}
export declare function RoundAction(props: RoundActionProps): React.ReactElement;

export interface TextFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  /** Texto fixo antes do valor ("username :", "https://"). Vira o nome acessível do campo. */
  prefix?: React.ReactNode;
  variant?: 'outline' | 'filled';
}
export declare function TextField(props: TextFieldProps): React.ReactElement;

export interface SearchFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {}
export declare function SearchField(props: SearchFieldProps): React.ReactElement;

export interface SelectOption { value: string; label: React.ReactNode }
export interface SelectProps {
  options: SelectOption[];
  value?: string | null;
  defaultValue?: string | null;
  onChange?: (value: string) => void;
  placeholder?: string;
  defaultOpen?: boolean;
  'aria-label'?: string;
  className?: string;
  style?: React.CSSProperties;
}
export declare function Select(props: SelectProps): React.ReactElement;

export interface ToggleProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onChange'> {
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
  /** Nome acessível do interruptor. */
  label: string;
}
export declare function Toggle(props: ToggleProps): React.ReactElement;

export interface SliderProps {
  value?: number;
  defaultValue?: number;
  min?: number;
  max?: number;
  step?: number;
  onChange?: (value: number) => void;
  icon?: IconName;
  /** Nome acessível ("Volume", "Brilho"). */
  label: string;
  className?: string;
  style?: React.CSSProperties;
}
export declare function Slider(props: SliderProps): React.ReactElement;

export interface DialProps {
  /** 0–100, de -135° a +135°. */
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  label?: string;
  className?: string;
}
export declare function Dial(props: DialProps): React.ReactElement;

export interface ListCardItem { id?: string; marker: React.ReactNode; title: React.ReactNode; meta?: React.ReactNode; value: React.ReactNode; detail?: React.ReactNode }
export interface ListCardProps { items: ListCardItem[]; className?: string; style?: React.CSSProperties }
export declare function ListCard(props: ListCardProps): React.ReactElement;

export interface StatCardProps { percent: number; value: React.ReactNode; label?: React.ReactNode; className?: string; style?: React.CSSProperties }
export declare function StatCard(props: StatCardProps): React.ReactElement;

export interface CardProps extends Omit<React.HTMLAttributes<HTMLElement>, 'title'> {
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  /** Elemento no canto superior direito (Badge, IconButton sm). */
  aside?: React.ReactNode;
  /** Botões no rodapé do card. */
  actions?: React.ReactNode;
}
export declare function Card(props: CardProps): React.ReactElement;

export interface TabItem { value: string; label: React.ReactNode }
export interface TabsProps { items: TabItem[]; value?: string; defaultValue?: string; onChange?: (value: string) => void; 'aria-label'?: string; className?: string; style?: React.CSSProperties }
export declare function Tabs(props: TabsProps): React.ReactElement;

export interface CheckboxProps extends React.InputHTMLAttributes<HTMLInputElement> { label?: React.ReactNode }
export declare function Checkbox(props: CheckboxProps): React.ReactElement;

export interface RadioOption { value: string; label: React.ReactNode; disabled?: boolean }
export interface RadioGroupProps { options: RadioOption[]; value?: string | null; defaultValue?: string | null; onChange?: (value: string) => void; label?: React.ReactNode; name?: string; className?: string; style?: React.CSSProperties }
export declare function RadioGroup(props: RadioGroupProps): React.ReactElement;

export interface StepperProps { value?: number; defaultValue?: number; min?: number; max?: number; step?: number; onChange?: (value: number) => void; label?: string; format?: (value: number) => React.ReactNode; className?: string; style?: React.CSSProperties }
export declare function Stepper(props: StepperProps): React.ReactElement;

export type Tone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger';
export interface BadgeProps { tone?: Tone; icon?: IconName; children?: React.ReactNode; className?: string; style?: React.CSSProperties }
export declare function Badge(props: BadgeProps): React.ReactElement;

export interface ProgressBarProps { value: number; max?: number; label?: string; showValue?: boolean; className?: string; style?: React.CSSProperties }
export declare function ProgressBar(props: ProgressBarProps): React.ReactElement;

export interface AlertProps { tone?: 'info' | 'success' | 'warning' | 'danger'; title?: React.ReactNode; children?: React.ReactNode; icon?: IconName; onClose?: () => void; className?: string; style?: React.CSSProperties }
export declare function Alert(props: AlertProps): React.ReactElement;

export interface NavItem { value: string; label: string; icon: IconName }
export interface BottomNavProps { items: NavItem[]; value?: string; defaultValue?: string; onChange?: (value: string) => void; 'aria-label'?: string; className?: string; style?: React.CSSProperties }
export declare function BottomNav(props: BottomNavProps): React.ReactElement;

export interface AvatarProps { name: string; src?: string; size?: number; status?: boolean; className?: string; style?: React.CSSProperties }
export declare function Avatar(props: AvatarProps): React.ReactElement;

declare global {
  interface Window {
    Relevo: {
      Button: typeof Button; IconButton: typeof IconButton; KeyTile: typeof KeyTile; RoundAction: typeof RoundAction;
      TextField: typeof TextField; SearchField: typeof SearchField; Select: typeof Select; Toggle: typeof Toggle;
      Slider: typeof Slider; Dial: typeof Dial; ListCard: typeof ListCard; StatCard: typeof StatCard;
      Card: typeof Card; Tabs: typeof Tabs; Checkbox: typeof Checkbox; RadioGroup: typeof RadioGroup; Stepper: typeof Stepper;
      Badge: typeof Badge; ProgressBar: typeof ProgressBar; Alert: typeof Alert; BottomNav: typeof BottomNav; Avatar: typeof Avatar;
      Icon: typeof Icon; icons: IconName[];
    };
  }
}
