import './globals.css'
import localFont from 'next/font/local'
import Navbar from '@/components/Navbar'

const seasons = localFont({src:'../public/fonts/TheSeasons.ttf',variable:'--font-seasons-local',display:'swap'})
const tanpearl = localFont({src:'../public/fonts/TanPearl.ttf',variable:'--font-tanpearl-local',display:'swap'})

export const metadata = {
  title: "Awy's Corner — Words we cannot speak",
  description: "A quiet corner for honest, gentle and real words by Awele.",
  icons:{icon:'/logo.svg'},
  openGraph:{title:"Awy's Corner",description:'Words we cannot speak. Honest. Gentle. Real.',type:'website'},
}

export default function RootLayout({children}:{children:React.ReactNode}) {
 return <html lang="en"><body className={`${seasons.variable} ${tanpearl.variable} flex min-h-screen flex-col bg-awy-light font-seasons text-awy-espresso antialiased`}>
   <Navbar/><main className="flex-1">{children}</main>
   <footer className="mt-20 border-t border-awy-espresso/15 bg-awy-sand/55"><div className="site-shell flex flex-col items-center justify-between gap-3 py-8 text-center sm:flex-row sm:text-left"><div><p className="font-tanpearl text-xl">Awy's Corner</p><p className="mt-1 text-sm text-awy-espresso/65">A little space for the words we cannot speak.</p></div><p className="eyebrow">© {new Date().getFullYear()} Awy's Corner · Made with feeling</p></div></footer>
 </body></html>
}
