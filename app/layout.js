import "./globals.css";

export const metadata = {
  title: "TYS-WARP | The Yarn Story",
  description: "The Yarn Story operations",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
