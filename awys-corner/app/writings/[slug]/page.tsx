import {client} from '@/sanity/lib/client'
import {PortableText, type PortableTextComponents} from '@portabletext/react'
import {notFound} from 'next/navigation'
import ArticleEngagement from '@/components/ArticleEngagement'
import ViewTracker from '@/components/ViewTracker'
import Link from 'next/link'
import {urlFor} from '@/sanity/lib/image'

const paragraph = ({children, value}: any) => (
  <p
    style={{
      textAlign:
        value?.style === 'center' ? 'center' :
        value?.style === 'right' ? 'right' :
        value?.style === 'left' ? 'left' : 'left',
    }}
  >
    {children}
  </p>
)

const components:PortableTextComponents={
    block:{
        normal:paragraph,
        left:paragraph,
        center:paragraph,
        right:paragraph,
        h1:({children})=><h1>{children}</h1>,
        h2:({children})=><h2>{children}</h2>,
        h3:({children})=><h3>{children}</h3>,
        h4:({children})=><h4>{children}</h4>,
        blockquote:({children})=><blockquote>{children}</blockquote>
    },
    marks:{
        link:({children,value})=><a href={(value as any).href} target="_blank" rel="noreferrer">{children}</a>,
        textStyle: ({children, value}: any) => (
            <span
                style={{
                fontFamily:
                    value?.fontFamily === 'sans'
                    ? 'Arial, sans-serif'
                    : undefined,
                fontSize: value?.fontSize || undefined,
                }}
            >
                {children}
            </span>
        ),
    },
    types:{
        image:({value})=><figure> <img src={urlFor(value).width(1400).url()} alt={value.alt||''}/>{value.caption&&<figcaption className="text-center text-sm text-awy-espresso/60">{value.caption}</figcaption>}</figure>
    }
}
export default async function ArticlePage({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const post=await client.fetch(`*[_type == "post" && slug.current == $slug][0]{_id,title,slug,publishedAt,"imageUrl":mainImage.asset->url,"imageAlt":mainImage.alt,body}`,{slug});if(!post)notFound();return <><ViewTracker slug={slug}/><article className="site-shell max-w-4xl py-10 sm:py-16"><Link href="/writings" className="eyebrow soft-link">← Back to the writings</Link><header className="mx-auto mb-10 mt-8 max-w-3xl text-center"><p className="eyebrow">{post.publishedAt?new Date(post.publishedAt).toLocaleDateString('en',{day:'numeric',month:'long',year:'numeric'}):"A note from Awy"}</p><h1 className="display-title mt-5 text-5xl sm:text-6xl">{post.title}</h1><div className="mx-auto mt-6 h-px w-16 bg-awy-caramel"/></header>{post.imageUrl&&<div className="mb-12 overflow-hidden rounded-2xl"><img src={post.imageUrl} alt={post.imageAlt||post.title} className="max-h-[560px] w-full object-cover"/></div>}<div className="article-prose mx-auto max-w-[700px]"><PortableText value={post.body} components={components}/></div><div className="mx-auto mt-14 max-w-[700px] border-t border-awy-espresso/15 pt-8 text-center"><p className="font-tanpearl text-2xl">Thank you for reading.</p><p className="mt-2 text-sm text-awy-espresso/65">Your time here means a lot. — Awele</p></div><div className="mx-auto max-w-[700px]"><ArticleEngagement slug={slug}/></div></article></>}
