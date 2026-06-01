import './globals.css'

export const metadata = {
  title: 'Gerador de QR Code – Predialnet',
  description: 'Gere QR codes com a identidade visual da Predialnet',
}

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body className="bg-[#f5f5f5] text-gray-900 min-h-screen antialiased">
        {children}
      </body>
    </html>
  )
}
