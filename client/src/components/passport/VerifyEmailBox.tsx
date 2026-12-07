import { MailCheck } from "lucide-react";
import { useState, type FormEvent } from "react";
import { sendVerificationCode } from "../../api/auth";
import { useAuth } from "../../contexts/AuthContext";
import { CodeField, FormError, getErrorMessage, SubmitButton } from "../auth/FormParts";

export function VerifyEmailBox() {
  const { user, verifyEmail } = useAuth();
  const [code, setCode] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);

  if (!user || user.emailVerified) {
    return null;
  }

  async function handleResend() {
    setError(null);
    setNotice(null);

    try {
      await sendVerificationCode();
      setNotice("Enviamos um novo código.");
    } catch (resendError) {
      setError(getErrorMessage(resendError));
    }
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setIsSending(true);

    try {
      await verifyEmail(code);
    } catch (verifyError) {
      setError(getErrorMessage(verifyError));
    } finally {
      setIsSending(false);
    }
  }

  return (
    <section className="mt-4 rounded-2xl bg-cyan-300/10 p-4 ring-1 ring-cyan-300/25">
      <div className="flex items-start gap-3">
        <MailCheck size={20} className="mt-0.5 shrink-0 text-cyan-200" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-cyan-100">Confirme seu e-mail</p>
          <p className="mt-1 text-xs text-white/60">
            Enviamos um código para <strong className="text-white/85">{user.email}</strong>. Isso protege sua conta e
            ajuda a recuperar a senha.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-4 space-y-3">
        <CodeField value={code} onChange={setCode} />
        {notice && <p className="text-xs text-cyan-100">{notice}</p>}
        <FormError message={error} />
        <SubmitButton isSending={isSending}>Confirmar e-mail</SubmitButton>
        <button type="button" onClick={handleResend} className="w-full text-center text-xs text-white/50 hover:text-white">
          Enviar outro código
        </button>
      </form>
    </section>
  );
}
