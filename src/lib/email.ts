import { Resend } from "resend";

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

export async function sendVideoReadyEmail(params: {
  to: string;
  title: string;
  thumbnailUrl?: string;
  videoUrl?: string;
  downloadUrl?: string;
}) {
  if (!resend) {
    console.log("[email] Video ready (Resend not configured):", params.title);
    return;
  }

  const from = process.env.RESEND_FROM_EMAIL || "VidMax <onboarding@resend.dev>";

  await resend.emails.send({
    from,
    to: params.to,
    subject: `Your video "${params.title}" is ready`,
    html: `
      <div style="font-family:sans-serif;max-width:560px;margin:0 auto">
        <h1 style="color:#7c3aed">VidMax</h1>
        <p>Your AI short video is ready to publish.</p>
        <h2>${params.title}</h2>
        ${params.thumbnailUrl ? `<img src="${params.thumbnailUrl}" alt="thumbnail" style="width:100%;border-radius:12px" />` : ""}
        <p>
          ${params.downloadUrl ? `<a href="${params.downloadUrl}" style="background:#7c3aed;color:white;padding:12px 24px;border-radius:8px;text-decoration:none;display:inline-block">Download Video</a>` : ""}
        </p>
      </div>
    `,
  });
}

export async function sendPublishedEmail(params: {
  to: string;
  title: string;
  platform: string;
}) {
  if (!resend) {
    console.log("[email] Published on", params.platform, params.title);
    return;
  }

  const from = process.env.RESEND_FROM_EMAIL || "VidMax <onboarding@resend.dev>";

  await resend.emails.send({
    from,
    to: params.to,
    subject: `Published on ${params.platform}: ${params.title}`,
    html: `<p>Your video <strong>${params.title}</strong> was published to ${params.platform}.</p>`,
  });
}
