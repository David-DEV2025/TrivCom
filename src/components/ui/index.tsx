// Componentes UI reutilizáveis — design system interno do TrivCom
import { cn } from '@/lib/utils'
import { Loader2 } from 'lucide-react'
import React from 'react'

// ─── BADGE ───────────────────────────────────────────────────────────────────
interface BadgeProps {
  children: React.ReactNode
  className?: string
}
export function Badge({ children, className }: BadgeProps) {
  return (
    <span className={cn('inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium', className)}>
      {children}
    </span>
  )
}

// ─── BOTÃO ───────────────────────────────────────────────────────────────────
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
  icon?: React.ReactNode
}
export function Button({
  children, variant = 'primary', size = 'md', loading, icon,
  className, disabled, ...props
}: ButtonProps) {
  const base = 'inline-flex items-center gap-2 font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed'
  const variants = {
    primary: 'bg-green-600 hover:bg-green-500 text-white',
    secondary: 'bg-gray-800 hover:bg-gray-700 text-gray-200 border border-gray-700',
    ghost: 'hover:bg-gray-800 text-gray-400 hover:text-white',
    danger: 'bg-red-900 hover:bg-red-800 text-red-200 border border-red-800',
  }
  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-5 py-2.5 text-sm',
  }
  return (
    <button
      className={cn(base, variants[variant], sizes[size], className)}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? <Loader2 size={14} className="animate-spin" /> : icon}
      {children}
    </button>
  )
}

// ─── CARD ────────────────────────────────────────────────────────────────────
interface CardProps { children: React.ReactNode; className?: string }
export function Card({ children, className }: CardProps) {
  return (
    <div className={cn('bg-gray-900 border border-gray-800 rounded-xl', className)}>
      {children}
    </div>
  )
}
export function CardHeader({ children, className }: CardProps) {
  return (
    <div className={cn('px-5 py-4 border-b border-gray-800 flex items-center justify-between', className)}>
      {children}
    </div>
  )
}
export function CardTitle({ children, className }: CardProps) {
  return <h3 className={cn('text-sm font-semibold text-white', className)}>{children}</h3>
}
export function CardContent({ children, className }: CardProps) {
  return <div className={cn('p-5', className)}>{children}</div>
}

// ─── INPUT ───────────────────────────────────────────────────────────────────
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}
export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, className, ...props }, ref) => (
    <div className="space-y-1.5">
      {label && <label className="block text-xs font-medium text-gray-400">{label}</label>}
      <input
        ref={ref}
        className={cn(
          'w-full bg-gray-800 border text-white text-sm rounded-lg px-3 py-2',
          'placeholder-gray-600 transition-colors',
          'focus:outline-none focus:ring-1 focus:ring-green-500 focus:border-green-500',
          error ? 'border-red-600' : 'border-gray-700',
          className
        )}
        {...props}
      />
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  )
)
Input.displayName = 'Input'

// ─── SELECT ──────────────────────────────────────────────────────────────────
interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  error?: string
}
export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, className, children, ...props }, ref) => (
    <div className="space-y-1.5">
      {label && <label className="block text-xs font-medium text-gray-400">{label}</label>}
      <select
        ref={ref}
        className={cn(
          'w-full bg-gray-800 border text-white text-sm rounded-lg px-3 py-2',
          'focus:outline-none focus:ring-1 focus:ring-green-500 focus:border-green-500',
          error ? 'border-red-600' : 'border-gray-700',
          className
        )}
        {...props}
      >
        {children}
      </select>
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  )
)
Select.displayName = 'Select'

// ─── TEXTAREA ────────────────────────────────────────────────────────────────
interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
}
export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, className, ...props }, ref) => (
    <div className="space-y-1.5">
      {label && <label className="block text-xs font-medium text-gray-400">{label}</label>}
      <textarea
        ref={ref}
        className={cn(
          'w-full bg-gray-800 border text-white text-sm rounded-lg px-3 py-2 resize-none',
          'placeholder-gray-600 transition-colors',
          'focus:outline-none focus:ring-1 focus:ring-green-500 focus:border-green-500',
          error ? 'border-red-600' : 'border-gray-700',
          className
        )}
        {...props}
      />
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  )
)
Textarea.displayName = 'Textarea'

// ─── EMPTY STATE ─────────────────────────────────────────────────────────────
interface EmptyProps { icon?: React.ReactNode; title: string; description?: string; action?: React.ReactNode }
export function Empty({ icon, title, description, action }: EmptyProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      {icon && <div className="text-gray-700 mb-4">{icon}</div>}
      <p className="text-gray-400 font-medium">{title}</p>
      {description && <p className="text-gray-600 text-sm mt-1 max-w-xs">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

// ─── SKELETON ────────────────────────────────────────────────────────────────
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse bg-gray-800 rounded-lg', className)} />
}

// ─── DIVIDER ─────────────────────────────────────────────────────────────────
export function Divider({ className }: { className?: string }) {
  return <hr className={cn('border-gray-800', className)} />
}
