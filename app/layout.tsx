import "./site.css";
export const metadata = {
  title: "Nayela Beauty Studio | Tudor, Mombasa",
  description:
    "Explore nails, brows, waxing, lashes and bridal makeup in Tudor, Mombasa.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
