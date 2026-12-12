import { Figtree } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import Navbar from "@/components/Navbar";
import SmoothScroll from "@/components/SmoothScroll";
import Preloader from "@/components/Preloader";

const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree" });
const pixeloid = localFont({ src: "./fonts/PixeloidSans-Bold.ttf", weight: "700", variable: "--font-pixeloid" });

export const metadata = {
  title: "Edu Nitre, AI Specialist",
  description:
    "Edu Nitre is an AI Specialist who builds AI automations, games and animation. Walk up the tower, see the work and play the game.",
};

const THEME_BOOTSTRAP_SCRIPT = `
  (function () {
    try {
      var stored = localStorage.getItem("theme");
      var theme = stored === "light" || stored === "dark"
        ? stored
        : (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
      document.documentElement.setAttribute("data-theme", theme);
    } catch (e) {}
  })();
`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${figtree.variable} ${pixeloid.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOTSTRAP_SCRIPT }} />
      </head>
      <body className="min-h-screen bg-bg text-ink antialiased">
        <Preloader />
        <SmoothScroll>
          <Navbar />
          {children}
        </SmoothScroll>
      </body>
    </html>
  );
}
