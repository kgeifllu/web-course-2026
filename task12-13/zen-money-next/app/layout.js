import Link from 'next/link';
import './globals.css';

export const metadata = {
  title: 'Zen-Money',
  description: 'Учёт доходов и расходов',
};

export default function RootLayout({ children }) {
  return (
    <html lang="ru">
      <body>
        <header className="header">
          <Link href="/" className="logo">Zen-Money</Link>
          <nav>
            <Link href="/">Операции</Link>
            <Link href="/add">Добавить</Link>
          </nav>
        </header>
        <main className="container">{children}</main>
      </body>
    </html>
  );
}
