import type { Metadata } from "next";
import "./globals.css";

import { Providers } from "@/components/Providers";
import { Toaster } from "sonner";
import { getMessages } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { m } = await getMessages();
  return { title: m.meta.title, description: m.meta.description };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { locale } = await getMessages();

  return (
    <html lang={locale} className="dark">
      <body className="min-h-screen bg-background text-foreground flex flex-col antialiased overflow-x-hidden">     

        <Providers locale={locale}>  
          <Toaster position="bottom-right" richColors />
          {children}
        </Providers>
        
      </body>
    </html>
  );
}
