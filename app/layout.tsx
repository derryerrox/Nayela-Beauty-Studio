import "./site.css";
import "./glass.css";
const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
export const metadata = {
  icons: {
    icon: [
      { url: base + "/favicon.ico", type: "image/x-icon" },
      { url: base + "/favicon.png", type: "image/png", sizes: "128x128" },
    ],
    apple: base + "/favicon.png",
  },
  title: "Nayela Beauty Studio | Tudor, Mombasa",
  description:
    "Explore nails, brows, waxing, lashes and bridal makeup in Tudor, Mombasa.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{document.documentElement.dataset.theme=localStorage.getItem('nayela-theme')==='light'?'light':'dark'}catch{}",
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
