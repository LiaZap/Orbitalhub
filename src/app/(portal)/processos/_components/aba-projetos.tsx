import { AnelProgresso } from "@/components/ui/anel-orbital";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { TOM_STATUS_PROJETO, type Projeto } from "@/lib/mocks/processos";
import { EstadoVazio } from "./estado-vazio";

export interface AbaProjetosProps {
  projetos: readonly Projeto[];
}

/**
 * Aba PROJETOS — cada card traz o anel de progresso (uso sancionado do anel
 * orbital, design-system.md secao 4) com o percentual no centro.
 */
export function AbaProjetos({ projetos }: AbaProjetosProps) {
  if (projetos.length === 0) {
    return (
      <EstadoVazio
        titulo="Nenhum projeto em órbita"
        descricao="Assim que a Orbital iniciar um projeto para você, ele aparece aqui com o progresso em tempo real."
      />
    );
  }

  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(280px,1fr))] gap-3.5">
      {projetos.map((projeto, i) => (
        <Card
          key={projeto.id}
          className="flex items-center gap-3.5 p-4.5 motion-safe:animate-rise"
          style={{ animationDelay: `${i * 50}ms` }}
        >
          <AnelProgresso
            valor={projeto.progresso}
            total={100}
            tamanho={60}
            espessura={6}
          >
            <span className="tabular font-display text-[13px] font-bold text-txt-primary">
              {projeto.progresso}%
            </span>
          </AnelProgresso>

          <div className="min-w-0">
            <p className="text-[13.5px] leading-[1.35] font-semibold text-txt-primary">
              {projeto.nome}
            </p>
            <p className="mt-1 text-[11.5px] text-txt-muted">
              {projeto.responsavel} · até {projeto.prazo}
            </p>
            <Badge tom={TOM_STATUS_PROJETO[projeto.status]} className="mt-2">
              {projeto.status}
            </Badge>
          </div>
        </Card>
      ))}
    </div>
  );
}
