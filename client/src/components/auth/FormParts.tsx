import { Eye, EyeOff, LoaderCircle } from "lucide-react";
import { useState, type ReactNode } from "react";

const INPUT_CLASS =
  "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none transition-colors [color-scheme:dark] placeholder:text-white/30 focus:border-cyan-300/60 focus:bg-white/10";

type FieldProps = {
  label: string;
  type: string;
  value: string;
  autoComplete: string;
  onChange: (value: string) => void;
  inputMode?: "numeric" | "email" | "text";
  maxLength?: number;
};

export function Field({ label, type, value, autoComplete, onChange, inputMode, maxLength }: FieldProps) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-white/60">{label}</span>
      <input
        type={type}
        value={value}
        required
        autoComplete={autoComplete}
        inputMode={inputMode}
        maxLength={maxLength}
        onChange={(event) => onChange(event.target.value)}
        className={INPUT_CLASS}
      />
    </label>
  );
}

type PasswordFieldProps = {
  label?: string;
  value: string;
  isNew: boolean;
  onChange: (value: string) => void;
};

export function PasswordField({ label = "Senha", value, isNew, onChange }: PasswordFieldProps) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div className="relative">
      <Field
        label={label}
        type={isVisible ? "text" : "password"}
        value={value}
        autoComplete={isNew ? "new-password" : "current-password"}
        onChange={onChange}
      />
      <button
        type="button"
        onClick={() => setIsVisible((visible) => !visible)}
        aria-label={isVisible ? "Esconder senha" : "Mostrar senha"}
        className="absolute bottom-3 right-3 text-white/50 hover:text-white"
      >
        {isVisible ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </div>
  );
}

export function CodeField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-white/60">Código de 6 números</span>
      <input
        type="text"
        value={value}
        required
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={6}
        onChange={(event) => onChange(event.target.value.replace(/\D/g, ""))}
        className={`${INPUT_CLASS} text-center font-display text-2xl tracking-[0.5em]`}
      />
    </label>
  );
}

export function FormError({ message }: { message: string | null }) {
  if (!message) {
    return null;
  }

  return (
    <p role="alert" className="rounded-xl bg-rose-500/15 px-4 py-3 text-sm text-rose-200">
      {message}
    </p>
  );
}

export function SubmitButton({ isSending, children }: { isSending: boolean; children: ReactNode }) {
  return (
    <button
      type="submit"
      disabled={isSending}
      className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-cyan-300 to-violet-400 py-3.5 text-sm font-semibold text-space-950 transition-opacity disabled:opacity-60"
    >
      {isSending && <LoaderCircle size={16} className="animate-spin" />}
      {children}
    </button>
  );
}

export function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Algo deu errado. Tente de novo.";
}
