"use client";

import * as React from "react";

import { useSessao } from "@/components/providers/sessao-provider";
import { useToast } from "@/components/ui/toast";
import { concluirTrilhaAction } from "@/lib/actions/academy";
import { temPermissao } from "@/lib/auth/permissoes";
import { concluirTrilha, type Trilha } from "@/lib/mocks/academy";
import { GradeTrilhas } from "./grade-trilhas";
import { ModalQuiz } from "./modal-quiz";
import { TelaAula } from "./tela-aula";

export interface AcademyClienteProps {
  trilhasIniciais: readonly Trilha[];
}

/**
 * Orbital Academy — grade de trilhas -> tela de aula -> quiz -> certificado.
 *
 * RBAC: os tres papeis do portal veem a Academy. O guard abaixo e a rede de
 * seguranca da UI para o segmented "VER COMO" da topbar, que troca a persona em
 * RUNTIME (a Equipe Orbital nao ve este modulo). A page do servidor ja barrou o
 * acesso direto pela URL — sao duas guardas, de proposito.
 */
export function AcademyCliente({ trilhasIniciais }: AcademyClienteProps) {
  const { sessao } = useSessao();
  const { toast } = useToast();

  const [trilhas, setTrilhas] = React.useState<readonly Trilha[]>(trilhasIniciais);
  const [abertaId, setAbertaId] = React.useState<string | null>(null);
  const [quizAberto, setQuizAberto] = React.useState(false);
  const [salvando, setSalvando] = React.useState(false);

  if (!temPermissao(sessao, "academy:ver")) return null;

  const aberta = trilhas.find((t) => t.id === abertaId) ?? null;

  function abrir(trilha: Trilha) {
    setAbertaId(trilha.id);
    toast(`Abrindo a trilha "${trilha.titulo}"`, "primario");
  }

  function voltar() {
    setAbertaId(null);
    setQuizAberto(false);
  }

  /**
   * Fim do quiz: a trilha vai a 100%, o certificado e emitido e o aluno volta
   * para a grade — de onde ve o selo de conclusao no card (prototipo: finishQuiz).
   */
  async function finalizar() {
    if (!aberta) return;
    const trilha = aberta;
    setSalvando(true);

    try {
      const r = await concluirTrilhaAction(trilha.id);
      if (!r.ok) {
        toast(r.aviso ?? "Não deu para registrar a conclusão agora. Tente de novo.", "erro");
        return;
      }

      // Usa a data do certificado que o servidor carimbou (autoritativa).
      const concluida = concluirTrilha(trilha);
      const final = r.concluidaEm ? { ...concluida, concluidaEm: r.concluidaEm } : concluida;
      setTrilhas((atuais) => atuais.map((t) => (t.id === trilha.id ? final : t)));

      setQuizAberto(false);
      setAbertaId(null);
      toast("Trilha concluída · certificado da equipe emitido", "sucesso");
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-[1180px] px-8 py-7">
      {aberta ? (
        <TelaAula
          key={aberta.id}
          trilha={aberta}
          alunoNome={sessao.usuario.nome}
          contaNome={sessao.conta.nome}
          onVoltar={voltar}
          onAbrirQuiz={() => setQuizAberto(true)}
        />
      ) : (
        <GradeTrilhas
          trilhas={trilhas}
          contaNome={sessao.conta.nome}
          onAbrir={abrir}
        />
      )}

      {aberta && quizAberto && (
        <ModalQuiz
          trilha={aberta}
          salvando={salvando}
          onFechar={() => setQuizAberto(false)}
          onConcluir={finalizar}
        />
      )}
    </div>
  );
}
