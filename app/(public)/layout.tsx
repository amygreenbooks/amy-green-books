import PublicShell, { publicMetadata, publicViewport } from "./publicShell";

export const metadata = publicMetadata;
export const viewport = publicViewport;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <PublicShell>{children}</PublicShell>;
}
