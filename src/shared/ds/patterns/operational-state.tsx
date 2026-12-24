"use client";
import { AlertCircle, CheckCircle2, CloudOff, Inbox, LoaderCircle, SearchX, ShieldAlert } from "lucide-react";
import { type ReactNode, useId } from "react";
import { Button } from "../ui";
export type OperationalStatus = "loading" | "empty" | "no-results" | "error" | "offline" | "forbidden" | "success";
const defaults: Record<OperationalStatus, { title: string; description: string; icon: typeof Inbox; action?: string }> =
  {
    loading: { title: "Carregando dados", description: "Aguarde enquanto buscamos os registros.", icon: LoaderCircle },
    empty: {
      title: "Nenhum registro ainda",
      description: "Adicione o primeiro registro para começar.",
      icon: Inbox,
      action: "Adicionar registro",
    },
    "no-results": {
      title: "Nenhum resultado encontrado",
      description: "Altere a busca ou remova os filtros.",
      icon: SearchX,
      action: "Limpar filtros",
    },
    error: {
      title: "Não foi possível carregar os dados",
      description: "Tente novamente. Se o problema continuar, entre em contato com o suporte.",
      icon: AlertCircle,
      action: "Tentar novamente",
    },
    offline: {
      title: "Você está offline",
      description: "Verifique sua conexão antes de continuar.",
      icon: CloudOff,
      action: "Reconectar",
    },
    forbidden: {
      title: "Acesso indisponível",
      description: "Seu perfil não possui permissão para este recurso.",
      icon: ShieldAlert,
      action: "Voltar",
    },
    success: {
      title: "Operação concluída",
      description: "Os dados foram processados com sucesso.",
      icon: CheckCircle2,
    },
  };
export type OperationalStateProps = {
  status: OperationalStatus;
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  secondary?: ReactNode;
};
export function OperationalState({
  status,
  title,
  description,
  actionLabel,
  onAction,
  secondary,
}: OperationalStateProps) {
  const id = useId(),
    config = defaults[status],
    Icon = config.icon,
    label = actionLabel ?? config.action;
  return (
    <section className="w2v-state-region" aria-labelledby={id} data-status={status} aria-busy={status === "loading"}>
      <div className="w2v-state-icon">
        <Icon size={25} aria-hidden="true" />
      </div>
      <div
        className="w2v-state-copy"
        role={status === "error" || status === "offline" ? "alert" : "status"}
        aria-atomic="true"
      >
        <h2 id={id}>{title ?? config.title}</h2>
        <p>{description ?? config.description}</p>
      </div>
      {((status !== "loading" && label && onAction) || secondary) && (
        <div className="w2v-state-actions">
          {status !== "loading" && label && onAction && (
            <Button variant={status === "error" || status === "offline" ? "outline" : "default"} onClick={onAction}>
              {label}
            </Button>
          )}
          {secondary}
        </div>
      )}
    </section>
  );
}
