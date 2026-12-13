import type { Metadata } from "next";
import { Anton, Archivo_Black, Poppins } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "../context/AuthContext";
import { CheckerBackground } from "../components/QuizUI";
import { SoundToggle } from "../components/SoundToggle";

const anton = Anton({
  variable: "--font-anton",
  weight: "400",
  subsets: ["latin"],
});

const archivoBlack = Archivo_Black({
  variable: "--font-archivo-black",
  weight: "400",
  subsets: ["latin"],
});

const poppins = Poppins({
  variable: "--font-poppins",
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Trivia Battle Royale",
  description: "Jeu de quiz trivia multijoueur en temps réel",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fr"
      className={`${anton.variable} ${archivoBlack.variable} ${poppins.variable} h-full antialiased`}
    >
      <head>
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,400,0,0"
        />
      </head>
      <body className="relative min-h-full flex flex-col text-ink">
        <CheckerBackground />
        <SoundToggle />
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
