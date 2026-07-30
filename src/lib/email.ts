import "server-only";

/**
 * Envio de e-mail PLUGÁVEL. Em produção usa o Resend (só uma API key, sem dep);
 * em dev, sem chave, LOGA no console — então convite/reset funcionam localmente
 * sem SMTP. Trocar por outro provedor = mexer só aqui.
 *   env: RESEND_API_KEY, EMAIL_FROM
 */
interface Email {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

const REMETENTE = process.env.EMAIL_FROM ?? "Orbital Hub <no-reply@orbital.local>";

export async function enviarEmail({ to, subject, html, text }: Email): Promise<void> {
  const chave = process.env.RESEND_API_KEY;

  if (chave) {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${chave}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: REMETENTE, to, subject, html, text }),
    });
    if (!r.ok) {
      throw new Error(`Resend falhou (${r.status}): ${await r.text().catch(() => "")}`);
    }
    return;
  }

  // Sem provedor (dev): loga. O link/token aparece aqui para testar o fluxo.
  console.log(`\n📧 [email · sem RESEND_API_KEY, modo dev]\n  para: ${to}\n  assunto: ${subject}\n  ${text ?? html}\n`);
}

/** Layout HTML mínimo e sóbrio para os e-mails transacionais. */
export function emailLink(titulo: string, corpo: string, botao: string, url: string): string {
  return `<div style="font-family:system-ui,sans-serif;max-width:480px;margin:0 auto;padding:24px;color:#1b1a16">
  <h1 style="font-size:18px;margin:0 0 12px">${titulo}</h1>
  <p style="font-size:14px;line-height:1.5;color:#423e35;margin:0 0 20px">${corpo}</p>
  <a href="${url}" style="display:inline-block;background:#1f1d19;color:#fff;text-decoration:none;padding:11px 20px;border-radius:8px;font-size:14px;font-weight:600">${botao}</a>
  <p style="font-size:12px;color:#a39c8e;margin:20px 0 0">Ou copie e cole: ${url}</p>
</div>`;
}
