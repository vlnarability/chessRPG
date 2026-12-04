import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Chess RPG",
  description: "Chess Strategy RPG – Web Prototype",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}): React.JSX.Element {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
