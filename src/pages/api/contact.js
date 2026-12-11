import { Resend } from "resend";
import { RESEND_API_KEY, CONTACT_TO_EMAIL } from "astro:env/server";
import { contactTopics } from "../../data/site.js";

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });
}

// This route runs on the server every time someone submits the form.
export const prerender = false;

export async function POST({ request, redirect }) {
  const formData = await request.formData();

  // 1. Honeypot: real visitors never see this field. Many bots fill it in.
  //    Pretend it worked so the bot learns nothing, but send no email.
  if (formData.get("website")) {
    return redirect("/thanks", 303);
  }

  // 2. Read the fields and trim extra spaces
  const name = (formData.get("name") || "").toString().trim();
  const email = (formData.get("email") || "").toString().trim();
  const topic = (formData.get("topic") || "").toString().trim();
  const message = (formData.get("message") || "").toString().trim();

  // 3. Validate on the server. The browser's checks can be skipped.
  const emailLooksValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const topicIsValid = contactTopics.includes(topic);

  if (
    !name ||
    !emailLooksValid ||
    !topicIsValid ||
    !message ||
    name.length > 100 ||
    email.length > 200 ||
    message.length > 2000
  ) {
    return redirect("/error", 303);
  }

  // 4. The secrets must exist
  if (!RESEND_API_KEY || !CONTACT_TO_EMAIL) {
    console.error("Missing RESEND_API_KEY or CONTACT_TO_EMAIL");
    return redirect("/error", 303);
  }

  // 5. Send the email. "await" means: wait here until Resend answers.
  const resend = new Resend(RESEND_API_KEY);
  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeTopic = escapeHtml(topic);
  const safeMessage = escapeHtml(message);

  const { error } = await resend.emails.send({
    from: "Sagay City Guide <onboarding@resend.dev>",
    to: CONTACT_TO_EMAIL,
    replyTo: email,
    subject: `Sagay City Guide inquiry: ${topic}`,
    text: `Name: ${name}\nEmail: ${email}\nTopic: ${topic}\n\n${message}`,
    html: `
      <!doctype html>
      <html lang="en">
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1">
          <title>Sagay City Guide inquiry</title>
        </head>
        <body style="margin:0;padding:32px 16px;background-color:#fbf9f4;font-family:Arial,Helvetica,sans-serif;color:#0b1f3a;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;border:1px solid #e9e2d2;border-radius:16px;background-color:#ffffff;overflow:hidden;">
            <tr>
              <td style="padding:28px 32px;background-color:#0b1f3a;">
                <table role="presentation" cellpadding="0" cellspacing="0">
                  <tr>
                    <td width="42" height="42" align="center" valign="middle" style="width:42px;height:42px;border-radius:50%;background-color:#1a9a98;color:#ffffff;font-family:Georgia,serif;font-size:22px;font-weight:bold;">S</td>
                    <td style="padding-left:12px;color:#f5f1e8;font-family:Georgia,serif;font-size:20px;font-weight:bold;">Sagay City Guide</td>
                  </tr>
                </table>
                <p style="margin:22px 0 0;color:#3cc4bc;font-size:12px;font-weight:bold;letter-spacing:1.5px;text-transform:uppercase;">Visitor inquiry</p>
                <h1 style="margin:8px 0 0;color:#ffffff;font-family:Georgia,serif;font-size:26px;line-height:1.25;">${safeTopic}</h1>
              </td>
            </tr>
            <tr>
              <td style="padding:28px 32px;">
                <p style="margin:0 0 20px;color:#4a5b73;font-size:15px;line-height:1.6;">A visitor sent a message through the Sagay City Guide.</p>
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
                  <tr>
                    <td style="padding:12px 0;border-bottom:1px solid #e9e2d2;color:#127c7c;font-size:12px;font-weight:bold;letter-spacing:1px;text-transform:uppercase;">Name</td>
                    <td align="right" style="padding:12px 0;border-bottom:1px solid #e9e2d2;color:#0b1f3a;font-size:14px;font-weight:bold;">${safeName}</td>
                  </tr>
                  <tr>
                    <td style="padding:12px 0;border-bottom:1px solid #e9e2d2;color:#127c7c;font-size:12px;font-weight:bold;letter-spacing:1px;text-transform:uppercase;">Email</td>
                    <td align="right" style="padding:12px 0;border-bottom:1px solid #e9e2d2;font-size:14px;"><a href="mailto:${safeEmail}" style="color:#0b1f3a;text-decoration:underline;">${safeEmail}</a></td>
                  </tr>
                  <tr>
                    <td style="padding:12px 0;color:#127c7c;font-size:12px;font-weight:bold;letter-spacing:1px;text-transform:uppercase;">Topic</td>
                    <td align="right" style="padding:12px 0;color:#0b1f3a;font-size:14px;">${safeTopic}</td>
                  </tr>
                </table>
                <div style="margin-top:24px;padding:20px;border-left:4px solid #f2674b;border-radius:4px;background-color:#f5f1e8;color:#0b1f3a;font-size:15px;line-height:1.7;white-space:pre-wrap;overflow-wrap:anywhere;">${safeMessage}</div>
                <p style="margin:24px 0 0;color:#4a5b73;font-size:13px;line-height:1.6;">Reply to this email to respond directly to the visitor.</p>
              </td>
            </tr>
            <tr>
              <td style="padding:16px 32px;background-color:#f5f1e8;color:#4a5b73;font-size:12px;line-height:1.5;">Sagay City Guide <span style="color:#127c7c;">&bull;</span> Negros Occidental, Philippines</td>
            </tr>
          </table>
        </body>
      </html>
    `,
  });

  if (error) {
    console.error(error);
    return redirect("/error", 303);
  }

  return redirect("/thanks", 303);
}
