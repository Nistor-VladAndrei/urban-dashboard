export const metadata = {
  title: 'Urban Environmental Dashboard',
  description: 'MVP – Air, Temperature, Vegetation layers',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  );
}
