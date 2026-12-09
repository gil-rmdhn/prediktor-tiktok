import "./globals.css";

export const metadata = {
  title: "Prediktor Sentimen Ulasan TikTok",
  description: "Demo perbandingan Naive Bayes dan SVM untuk analisis sentimen ulasan TikTok di Google Play Store",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
