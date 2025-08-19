import { Body, Button, Container, Head, Heading, Html, Link, Preview, Section, Text } from "@react-email/components"

export default function InvitationEmail({
  inviterName = "John Doe",
  workspaceName = "My Workspace",
  role = "developer",
  inviteUrl = "https://example.com/invite/token",
  expiresIn = "7 days",
}) {
  return (
    <Html>
      <Head />
      <Preview>You've been invited to join {workspaceName}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Section style={logoSection}>
            <Heading style={h1}>Project Manager</Heading>
          </Section>

          <Section style={section}>
            <Heading style={h2}>You're invited to join {workspaceName}</Heading>

            <Text style={text}>Hi there!</Text>

            <Text style={text}>
              <strong>{inviterName}</strong> has invited you to join the <strong>{workspaceName}</strong> workspace as a{" "}
              <strong>{role}</strong>.
            </Text>

            <Text style={text}>
              Join your team and start collaborating on projects with integrated GitHub and Notion workflows.
            </Text>

            <Section style={buttonSection}>
              <Button style={button} href={inviteUrl}>
                Accept Invitation
              </Button>
            </Section>

            <Text style={smallText}>Or copy and paste this URL into your browser:</Text>
            <Link href={inviteUrl} style={link}>
              {inviteUrl}
            </Link>

            <Text style={smallText}>This invitation will expire in {expiresIn}.</Text>

            <Text style={smallText}>If you don't want to join this workspace, you can safely ignore this email.</Text>
          </Section>

          <Section style={footer}>
            <Text style={footerText}>© 2024 Project Manager. All rights reserved.</Text>
          </Section>
        </Container>
      </Body>
    </Html>
  )
}

const main = {
  backgroundColor: "#f6f9fc",
  fontFamily: '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Ubuntu,sans-serif',
}

const container = {
  backgroundColor: "#ffffff",
  margin: "0 auto",
  padding: "20px 0 48px",
  marginBottom: "64px",
}

const logoSection = {
  padding: "32px 40px",
  textAlign: "center",
  borderBottom: "1px solid #e6ebf1",
}

const section = {
  padding: "0 40px",
}

const h1 = {
  color: "#1f2937",
  fontSize: "24px",
  fontWeight: "600",
  margin: "0",
}

const h2 = {
  color: "#1f2937",
  fontSize: "20px",
  fontWeight: "600",
  margin: "32px 0 16px",
}

const text = {
  color: "#374151",
  fontSize: "16px",
  lineHeight: "24px",
  margin: "16px 0",
}

const buttonSection = {
  textAlign: "center",
  margin: "32px 0",
}

const button = {
  backgroundColor: "#3b82f6",
  borderRadius: "8px",
  color: "#ffffff",
  fontSize: "16px",
  fontWeight: "600",
  textDecoration: "none",
  textAlign: "center",
  display: "inline-block",
  padding: "12px 24px",
}

const link = {
  color: "#3b82f6",
  fontSize: "14px",
  textDecoration: "underline",
  wordBreak: "break-all",
}

const smallText = {
  color: "#6b7280",
  fontSize: "14px",
  lineHeight: "20px",
  margin: "16px 0",
}

const footer = {
  borderTop: "1px solid #e6ebf1",
  padding: "32px 40px",
  textAlign: "center",
}

const footerText = {
  color: "#9ca3af",
  fontSize: "12px",
  margin: "0",
}
