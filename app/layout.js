export const metadata = {
  title: 'Dashboard',
  description: 'Task management dashboard',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
