import { redirect } from "vinext/shims/navigation-errors";
import { getSession } from "../lib/session";

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const session = await getSession()
  if (!session.isLoggedIn || session.role !== "admin") redirect("/")
  return children
}