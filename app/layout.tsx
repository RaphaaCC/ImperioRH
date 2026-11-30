import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Governo Imperial de Raphaa",
  description:
    "Portal de informações, serviços públicos e atendimento ao cidadão do Império de Raphaa.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
