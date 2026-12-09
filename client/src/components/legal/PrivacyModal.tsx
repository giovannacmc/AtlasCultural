import type { ReactNode } from "react";
import { Modal } from "../Modal";

const LAST_UPDATE = "9 de dezembro de 2026";
const REPOSITORY_URL = "https://github.com/giovannacmc/AtlasCultural";

type Props = {
  isOpen: boolean;
  onClose: () => void;
};

function Topic({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-6">
      <h3 className="font-display text-sm font-semibold text-white">{title}</h3>
      <div className="mt-2 space-y-2 text-sm leading-relaxed text-white/70">{children}</div>
    </section>
  );
}

export function PrivacyModal({ isOpen, onClose }: Props) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} label="Política de Privacidade" size="large">
      <h2 className="pr-10 font-display text-2xl font-bold">Política de Privacidade</h2>
      <p className="mt-1 text-xs text-white/45">Última atualização: {LAST_UPDATE}</p>

      <p className="mt-5 text-sm leading-relaxed text-white/70">
        O Atlas Cultural é um projeto pessoal e de portfólio. Esta página explica, de forma simples, quais dados são
        guardados, por que e como você controla esses dados, de acordo com a Lei Geral de Proteção de Dados (LGPD).
      </p>

      <Topic title="Dados que guardamos">
        <p>Só guardamos dados de quem cria uma conta:</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>nome, nome de usuário e e-mail, para identificar sua conta e enviar códigos de confirmação e de nova senha;</li>
          <li>data de nascimento, para mostrar sua idade no passaporte (só é possível criar conta a partir dos 13 anos);</li>
          <li>o boneco que você monta, usado como foto do passaporte;</li>
          <li>senha, guardada apenas de forma criptografada (ninguém consegue ler a senha original);</li>
          <li>as músicas e os filmes que você marca como conhecidos, com o país e a data, para montar seu passaporte;</li>
          <li>as notas e os textos das suas avaliações e a sua lista de Quero ver e Quero ouvir;</li>
          <li>as denúncias que você envia sobre avaliações de outras pessoas;</li>
          <li>quem você segue e as avaliações que você curte;</li>
          <li>a data do seu último acesso, para estatísticas gerais de uso.</li>
        </ul>
        <p>Quem só navega pelo globo, sem conta, não tem nenhum dado pessoal guardado.</p>
      </Topic>

      <Topic title="O que fica público">
        <p>
          Toda conta tem um perfil público, aberto para qualquer pessoa, com seu nome, seu nome de usuário, o seu
          monstrinho, os carimbos do passaporte, as últimas avaliações e a lista de quem você segue e de quem segue você. Suas avaliações (nota, texto e data) também
          aparecem na página da música ou do filme. Seu e-mail, sua data de nascimento e sua lista de Quero ver e Quero ouvir não
          aparecem para ninguém. Avaliações denunciadas podem ser revistas e removidas pela administração do site.
        </p>
      </Topic>

      <Topic title="Cookies">
        <p>
          Usamos um único cookie, necessário para manter você conectado depois de entrar. Ele não tem propaganda nem
          rastreamento e expira em 7 dias, ou quando você sai da conta.
        </p>
      </Topic>

      <Topic title="Serviços de terceiros">
        <p>
          Capas, prévias de 30 segundos, pôsteres e textos vêm direto do Deezer, do TMDB e da Wikipédia. Ao carregar esse
          conteúdo, seu navegador se conecta a esses serviços, que seguem as próprias políticas de privacidade. Seus dados
          de conta nunca são enviados a eles. Os e-mails com códigos são entregues por um serviço de envio de e-mails,
          que recebe apenas seu endereço e o código.
        </p>
      </Topic>

      <Topic title="Para que usamos os dados">
        <p>
          Apenas para fazer o site funcionar: entrar na conta, recuperar a senha e mostrar seu passaporte e seu
          histórico. A administração do site vê números gerais de uso e a lista de contas (nome, e-mail, data de
          cadastro e último acesso), mas nunca sua senha. Não vendemos, não compartilhamos e não usamos seus dados
          para anúncios.
        </p>
      </Topic>

      <Topic title="Seus direitos">
        <p>
          Você pode ver tudo o que marcou no seu passaporte, desmarcar um item na página da própria música ou do filme, editar ou apagar suas avaliações e excluir a conta a
          qualquer momento em Meu passaporte, Excluir minha conta. A exclusão apaga a conta, o histórico e as avaliações na hora.
        </p>
      </Topic>

      <Topic title="Contato">
        <p>
          Dúvidas sobre privacidade podem ser enviadas pelo{" "}
          <a href={REPOSITORY_URL} target="_blank" rel="noreferrer" className="text-cyan-200 hover:underline">
            repositório do projeto no GitHub
          </a>
          .
        </p>
      </Topic>
    </Modal>
  );
}
