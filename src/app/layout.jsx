import './globals.css';

export const metadata = {
  title: 'EmraKids — Management Grădinițe',
  description: 'Sistem de management pentru grădinițe',
};

export default function RootLayout({ children }) {
  return (
    <html lang="ro">
      <body>{children}</body>
    </html>
  );
}
