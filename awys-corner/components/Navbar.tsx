'use client'
import Link from 'next/link'
import { useState } from 'react'

export default function Navbar() {
  const [open,setOpen] = useState(false)
  const links = [{href:'/',label:'Home'},{href:'/writings',label:'The writings'},{href:'/about',label:'About'},{href:'/subscribe',label:'Letters from Awy'}]
  return <header className="sticky top-0 z-40 border-b border-awy-espresso/10 bg-awy-light/90 backdrop-blur-xl">
    <div className="site-shell flex h-[82px] items-center justify-between gap-4">
      <Link href="/" className="flex min-w-0 items-center gap-3" onClick={()=>setOpen(false)}>
        <img src="/logo.png" alt="Awy's Corner" className="h-12 w-12 rounded-full object-contain sm:h-14 sm:w-14" />
        <span className="truncate font-tanpearl text-[1.55rem] tracking-tight text-awy-espresso sm:text-3xl">Awy's Corner</span>
      </Link>
      <nav className="hidden items-center gap-8 md:flex">
        {links.slice(1).map(link=><Link key={link.href} href={link.href} className="eyebrow soft-link">{link.label}</Link>)}
      </nav>
      <button aria-label={open?'Close navigation':'Open navigation'} aria-expanded={open} onClick={()=>setOpen(!open)} className="flex h-11 w-11 flex-col items-center justify-center gap-[5px] rounded-full border border-awy-espresso/15 md:hidden">
        <span className={`h-px w-5 bg-awy-espresso transition-transform ${open?'translate-y-[3px] rotate-45':''}`}/><span className={`h-px w-5 bg-awy-espresso transition-opacity ${open?'opacity-0':''}`}/><span className={`h-px w-5 bg-awy-espresso transition-transform ${open?'-translate-y-[9px] -rotate-45':''}`}/>
      </button>
    </div>
    {open && <nav className="border-t border-awy-espresso/10 bg-awy-light px-6 py-7 md:hidden"><div className="mx-auto flex max-w-xl flex-col gap-6">{links.map(link=><Link key={link.href} href={link.href} onClick={()=>setOpen(false)} className="font-tanpearl text-2xl">{link.label}</Link>)}</div></nav>}
  </header>
}
