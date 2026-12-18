import "./style.css";
export const metadata = {
  title: "AutoVerse — McLaren 720S",
  description: "Interactive vehicle studio",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
