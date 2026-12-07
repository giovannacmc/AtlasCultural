import { motion } from "framer-motion";
import { useState, type FormEvent } from "react";
import { useAuth, type AuthMode } from "../../contexts/AuthContext";
import { Modal } from "../Modal";
import { PlanetLogo } from "../PlanetLogo";
import { ForgotPasswordForm } from "./ForgotPasswordForm";
import { Field, FormError, getErrorMessage, PasswordField, SubmitButton } from "./FormParts";

const TITLES: Record<AuthMode, string> = {
  login: "Que bom te ver de novo",
  register: "Tire seu passaporte",
  forgot: "Criar uma nova senha",
};

const TABS: { id: AuthMode; label: string }[] = [
  { id: "login", label: "Entrar" },
  { id: "register", label: "Criar conta" },
];

export function AuthModal({ onOpenPrivacy }: { onOpenPrivacy: () => void }) {
  const { authMode, authReason, openAuth, closeAuth, login, register } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);

  const mode = authMode ?? "login";
  const isRegister = mode === "register";

  function changeMode(nextMode: AuthMode) {
    setError(null);
    openAuth(nextMode, authReason ?? undefined);
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setIsSending(true);

    try {
      if (isRegister) {
        await register({ name, email, birthDate, password });
      } else {
        await login({ email, password });
      }

      setPassword("");
    } catch (submitError) {
      setError(getErrorMessage(submitError));
    } finally {
      setIsSending(false);
    }
  }

  return (
    <Modal isOpen={authMode !== null} onClose={closeAuth} label={TITLES[mode]}>
      <div className="flex flex-col items-center text-center">
        <PlanetLogo size={56} />
        <h2 className="mt-4 font-display text-xl font-bold">{TITLES[mode]}</h2>
        {mode !== "forgot" && (
          <p className="mt-2 text-sm text-white/60">
            {authReason ?? "Marque as músicas e os filmes que você conhece e colecione carimbos dos países."}
          </p>
        )}
      </div>

      {mode === "forgot" ? (
        <ForgotPasswordForm onBack={() => changeMode("login")} />
      ) : (
        <>
          <nav className="mt-6 flex gap-1 rounded-full bg-white/5 p-1">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => changeMode(tab.id)}
                className={`relative flex-1 rounded-full py-2 text-sm font-medium transition-colors ${mode === tab.id ? "text-space-950" : "text-white/70 hover:text-white"}`}
              >
                {mode === tab.id && <motion.span layoutId="auth-tab" className="absolute inset-0 rounded-full bg-cyan-300" />}
                <span className="relative">{tab.label}</span>
              </button>
            ))}
          </nav>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {isRegister && <Field label="Nome" type="text" value={name} autoComplete="name" onChange={setName} />}
            <Field label="E-mail" type="email" value={email} autoComplete="email" onChange={setEmail} />
            {isRegister && (
              <Field label="Data de nascimento" type="date" value={birthDate} autoComplete="bday" onChange={setBirthDate} />
            )}
            <PasswordField value={password} isNew={isRegister} onChange={setPassword} />

            {isRegister ? (
              <p className="text-xs text-white/45">A senha precisa ter pelo menos 8 caracteres.</p>
            ) : (
              <button
                type="button"
                onClick={() => changeMode("forgot")}
                className="text-xs text-cyan-200/80 underline-offset-2 hover:text-cyan-100 hover:underline"
              >
                Esqueci minha senha
              </button>
            )}

            <FormError message={error} />
            <SubmitButton isSending={isSending}>{isRegister ? "Criar minha conta" : "Entrar"}</SubmitButton>

            {isRegister && (
              <p className="text-center text-xs text-white/45">
                Ao criar a conta, você concorda com a{" "}
                <button type="button" onClick={onOpenPrivacy} className="text-cyan-200 underline-offset-2 hover:underline">
                  Política de Privacidade
                </button>
                .
              </p>
            )}
          </form>
        </>
      )}
    </Modal>
  );
}
