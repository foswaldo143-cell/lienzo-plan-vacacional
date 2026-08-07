import type { Metadata, Viewport } from "next";
import "./globals.css";
import { CartProvider } from "@/components/CartProvider";

export const metadata: Metadata = {
  title: "Lienzo · Plan Vacacional de Arte | 24 al 28 de agosto",
  description:
    "Cinco días, cinco talleres, una semana que tu hijo no va a olvidar. Grafito, cerámica, acuarela, lienzo y decoración de tortas con artistas profesionales. Elige tus días e inscríbete en 2 minutos.",
  openGraph: {
    title: "Lienzo · Plan Vacacional de Arte",
    description:
      "Del 24 al 28 de agosto. Elige los días, inscribe a tu hijo y reserva su cupo por WhatsApp.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#FAF6EF",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,600;9..144,700;9..144,900&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans antialiased">
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
