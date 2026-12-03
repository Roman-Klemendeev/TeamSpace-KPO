import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'TeamSpace — корпоративная социальная сеть',
  description: 'Прототип корпоративной социальной сети для учебного проекта по КПО',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
