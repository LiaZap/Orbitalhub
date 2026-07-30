"use client";

/**
 * Erro GLOBAL — substitui o root layout quando a raiz falha, então precisa de
 * <html>/<body> próprios e estilos inline (o CSS/tema pode não ter carregado).
 */
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="pt-BR">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#0d0e11",
          color: "#f2f3f5",
          fontFamily: "system-ui, -apple-system, sans-serif",
        }}
      >
        <div style={{ textAlign: "center", padding: 24, maxWidth: 420 }}>
          <h1 style={{ fontSize: 20, fontWeight: 600, margin: 0 }}>Algo deu errado</h1>
          <p style={{ color: "#8b9099", fontSize: 13, marginTop: 8 }}>
            Tivemos um erro inesperado. Tente novamente em instantes.
          </p>
          <button
            type="button"
            onClick={() => reset()}
            style={{
              marginTop: 20,
              padding: "10px 18px",
              borderRadius: 8,
              border: "none",
              background: "#4361ee",
              color: "#fff",
              fontSize: 13,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Tentar de novo
          </button>
        </div>
      </body>
    </html>
  );
}
