import { ClerkProvider } from "@clerk/nextjs"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import "./globals.css"
// import { Toaster } from "sonner"

export const metadata = {
  title: "DevSync - Project Management",
  description: "Manage your projects with GitHub and Notion integration",
}

export default function RootLayout({ children }) {
  return (
    <ClerkProvider>
      <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`}>
        <body className={GeistSans.className}>
          <main>{children}</main>
              {/* <Toaster 
            position="top-right"
            richColors
            closeButton
            toastOptions={{
              style: {
                background: 'white',
                color: 'black',
                border: '1px solid #e5e7eb'
              }
            }}
          /> */}
        </body>
      </html>
    </ClerkProvider>
  )
}