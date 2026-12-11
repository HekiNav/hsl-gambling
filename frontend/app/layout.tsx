"use server"
import type { Metadata } from "next";
import "./globals.css";
import NavBar from "./ui/navbar";
import { SessionProvider } from "./hooks/session";
import { getPlainSession } from "./lib/session";
import { gothamRounded, gothamXNarrow } from "./lib/font";
import { env } from "cloudflare:workers";

import { config } from '@fortawesome/fontawesome-svg-core'
import '@fortawesome/fontawesome-svg-core/styles.css'
config.autoAddCss = false


/* export const metadata: Metadata = {
  title: "HSl Gambling",
  description: "",
}; */

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const session = await getPlainSession()

  return (
    <html lang="en" className={gothamXNarrow.className + gothamRounded.className}>
      <body className="bg-5 h-screen flex flex-col">
        <SessionProvider session={session}>
          <NavBar></NavBar>
          <div className="grow w-full">
            {children}
          </div>
        </SessionProvider>
      </body>
    </html>
  );
}
