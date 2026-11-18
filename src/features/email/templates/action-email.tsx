import { Body, Button, Container, Head, Heading, Html, Preview, Section, Text } from "@react-email/components";

export interface ActionEmailProps {
  appName: string;
  title: string;
  intro: string;
  actionLabel?: string;
  url?: string;
  code?: string;
  outro: string;
}

export function ActionEmail({ appName, title, intro, actionLabel, url, code, outro }: ActionEmailProps) {
  return (
    <Html lang="pt-BR">
      <Head />
      <Preview>{title}</Preview>
      <Body style={{ backgroundColor: "#f6f6f6", fontFamily: "Arial, sans-serif" }}>
        <Container style={{ backgroundColor: "#ffffff", padding: 32, borderRadius: 8, maxWidth: 480 }}>
          <Text style={{ fontWeight: 700, fontSize: 18 }}>{appName}</Text>
          <Heading as="h1" style={{ fontSize: 22 }}>
            {title}
          </Heading>
          <Text>{intro}</Text>
          {code ? (
            <Section style={{ textAlign: "center", margin: "24px 0" }}>
              <Text style={{ fontSize: 32, letterSpacing: 8, fontWeight: 700 }}>{code}</Text>
            </Section>
          ) : null}
          {url && actionLabel ? (
            <Section style={{ textAlign: "center", margin: "24px 0" }}>
              <Button
                href={url}
                style={{ backgroundColor: "#111", color: "#fff", padding: "12px 20px", borderRadius: 6 }}
              >
                {actionLabel}
              </Button>
              <Text style={{ fontSize: 12, color: "#666", wordBreak: "break-all" }}>{url}</Text>
            </Section>
          ) : null}
          <Text style={{ fontSize: 12, color: "#666" }}>{outro}</Text>
        </Container>
      </Body>
    </Html>
  );
}
