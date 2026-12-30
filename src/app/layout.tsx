import type { Metadata } from "next";
import "@fontsource-variable/gabarito";
import "@fontsource-variable/atkinson-hyperlegible-next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "PetFriend, veterinaria", template: "%s | PetFriend" },
  description: "Registra a tu mascota, agenda su cita y consulta el costo aproximado desde tu cuenta.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-MX">
      <body>{children}</body>
    </html>
  );
}
