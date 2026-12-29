import './globals.css';

export const metadata = {
  title: 'Kajim AI - Instagram Auto Reply',
  description: 'AI Instagram Comment Auto-Reply & Moderation',
};

export default function RootLayout({ children }) {
  return (
    <html lang="bn">
      <body className="bg-slate-950 text-white antialiased">{children}</body>
    </html>
  );
}
