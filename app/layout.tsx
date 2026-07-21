import "./globals.css";

export const metadata = {
  title: "A/B Test Significance Calculator",
  description: "Check statistical significance of A/B test results",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
