import { useState, type FormEvent } from "react";
import { requestPasswordReset } from "../../api/auth";
import { useAuth } from "../../contexts/AuthContext";
import { CodeField, Field, FormError, getErrorMessage, PasswordField, SubmitButton } from "./FormParts";

export function ForgotPasswordForm({ onBack }: { onBack: () => void }) {
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [hasSentCode, setHasSentCode] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);

  async function run(action: () => Promise<void>) {
    setError(null);
    setIsSending(true);

    try {
      await action();
    } catch (actionError) {
      setError(getErrorMessage(actionError));
    } finally {
      setIsSending(false);
    }
  }

  function handleSendCode(event: FormEvent) {
    event.preventDefault();
    run(async () => {
      const { message } = await requestPasswordReset(email);
      setNotice(message);
      setHasSentCode(true);
    });
  }

  function handleReset(event: FormEvent) {
    event.preventDefault();
    run(() => resetPassword({ email, code, password }));
  }

  if (!hasSentCode) {
    return (
      <form onSubmit={handleSendCode} className="mt-6 space-y-4">
        <p className="text-sm text-white/60">Informe o e-mail da sua conta. Vamos enviar um código para você criar uma nova senha.</p>
        <Field label="E-mail" type="email" value={email} autoComplete="email" onChange={setEmail} />
        <FormError message={error} />
        <SubmitButton isSending={isSending}>Enviar código</SubmitButton>
        <button type="button" onClick={onBack} className="w-full text-center text-xs text-white/50 hover:text-white">
          Voltar para o login
        </button>
      </form>
    );
  }

  return (
    <form onSubmit={handleReset} className="mt-6 space-y-4">
      {notice && <p className="rounded-xl bg-cyan-300/10 px-4 py-3 text-sm text-cyan-100">{notice}</p>}
      <CodeField value={code} onChange={setCode} />
      <PasswordField label="Nova senha" value={password} isNew onChange={setPassword} />
      <p className="text-xs text-white/45">A senha precisa ter pelo menos 8 caracteres.</p>
      <FormError message={error} />
      <SubmitButton isSending={isSending}>Salvar nova senha</SubmitButton>
      <button
        type="button"
        onClick={() => setHasSentCode(false)}
        className="w-full text-center text-xs text-white/50 hover:text-white"
      >
        Não recebeu? Pedir outro código
      </button>
    </form>
  );
}
