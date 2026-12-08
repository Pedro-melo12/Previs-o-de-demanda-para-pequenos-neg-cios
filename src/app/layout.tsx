import type { Metadata, Viewport } from "next";
import "../../public/legacy/styles.css";

export const metadata: Metadata = {
  title: "VisãoBI – BI para Pequenos Negócios",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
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
