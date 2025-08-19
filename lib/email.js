import nodemailer from "nodemailer"
import { render } from "@react-email/render"
import InvitationEmail from "@/emails/invitation-email"

// Create Gmail transporter
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD, // Use App Password, not regular password
  },
})

export async function sendInvitationEmail({ to, inviterName, workspaceName, role, inviteUrl, expiresIn = "7 days" }) {
  // If you use a template function, make sure to await it:
  // e.g. const html = await renderInvitationEmailTemplate({ ... });

  const html = await render(
    InvitationEmail({
      inviterName,
      workspaceName,
      role,
      inviteUrl,
      expiresIn,
    }),
  ) // <-- ensure this is awaited

  try {
    // Send email
    const info = await transporter.sendMail({
      from: `"Project Manager" <${process.env.GMAIL_USER}>`,
      to,
      subject: `Invitation to join ${workspaceName}`,
      html, // <-- html must be a string, not a Promise
    })

    console.log("[v0] Email sent successfully:", info.messageId)
    return { success: true, messageId: info.messageId }
  } catch (error) {
    console.error("[v0] Error sending email:", error)
    return { success: false, error: error.message }
  }
}

export async function testEmailConnection() {
  try {
    await transporter.verify()
    console.log("[v0] Email server connection verified")
    return true
  } catch (error) {
    console.error("[v0] Email server connection failed:", error)
    return false
  }
}
