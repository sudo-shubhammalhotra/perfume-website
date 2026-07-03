import "./globals.css";

export const metadata = {
  title: "L'Essence | Luxury Perfume House",
  description: "A luxury perfume ecommerce experience inspired by editorial fragrance houses.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
