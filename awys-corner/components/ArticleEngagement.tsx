'use client'
import {useEffect,useState} from 'react'
import {createClient,type SupabaseClient} from '@supabase/supabase-js'

let browserClient:SupabaseClient|undefined
function supabase(){if(!browserClient){const url=process.env.NEXT_PUBLIC_SUPABASE_URL;const key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;if(!url||!key)throw new Error('Reader accounts are not configured yet.');browserClient=createClient(url,key)}return browserClient}

type Comment={id:string;body:string;created_at:string;author:string|null}
export default function ArticleEngagement({slug}:{slug:string}){
 const [user,setUser]=useState<{email?:string}|null>(null)
 const [email,setEmail]=useState('');const [sent,setSent]=useState(false);const [liked,setLiked]=useState(false);const [likes,setLikes]=useState(0);const [comments,setComments]=useState<Comment[]>([]);const [comment,setComment]=useState('');const [busy,setBusy]=useState(false);const [notice,setNotice]=useState('')
 useEffect(()=>{
  let unsubscribe:(()=>void)|undefined
  try{
   const db=supabase()
   const load=async(token?:string)=>{const r=await fetch(`/api/engagement?slug=${encodeURIComponent(slug)}`,{headers:token?{Authorization:`Bearer ${token}`}:{}});const d=await r.json();setLikes(d.likes||0);setComments(d.comments||[]);setLiked(!!d.liked)}
   db.auth.getSession().then(({data})=>{setUser(data.session?.user?{email:data.session.user.email}:null);void load(data.session?.access_token)})
   const {data:sub}=db.auth.onAuthStateChange((_event,session)=>{setUser(session?.user?{email:session.user.email}:null);void load(session?.access_token)})
   unsubscribe=()=>sub.subscription.unsubscribe()
  }catch(e){setNotice(e instanceof Error?e.message:'Reader features are unavailable.')}
  return()=>unsubscribe?.()
 },[slug])
 async function signIn(e:React.FormEvent){e.preventDefault();setBusy(true);setNotice('');try{const {error}=await supabase().auth.signInWithOtp({email,options:{emailRedirectTo:window.location.origin+window.location.pathname}});if(error)throw error;setSent(true)}catch(e){setNotice(e instanceof Error?e.message:'Could not send sign-in link.')}finally{setBusy(false)}}
 async function toggleLike(){if(!user){setNotice('Sign in with your email to leave a like.');return}setBusy(true);try{const {data:{session}}=await supabase().auth.getSession();const r=await fetch('/api/engagement',{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${session?.access_token}`},body:JSON.stringify({action:liked?'unlike':'like',slug})});const d=await r.json();if(!r.ok)throw new Error(d.error);setLiked(!liked);setLikes(d.likes)}catch(e){setNotice(e instanceof Error?e.message:'Could not update like.')}finally{setBusy(false)}}
 async function postComment(e:React.FormEvent){e.preventDefault();if(!user)return;setBusy(true);try{const {data:{session}}=await supabase().auth.getSession();const r=await fetch('/api/engagement',{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${session?.access_token}`},body:JSON.stringify({action:'comment',slug,body:comment})});const d=await r.json();if(!r.ok)throw new Error(d.error);setComments([d.comment,...comments]);setComment('');setNotice('Your comment is now part of the conversation.')}catch(e){setNotice(e instanceof Error?e.message:'Could not post comment.')}finally{setBusy(false)}}
 return <section className="mt-16 border-t border-awy-espresso/15 pt-10"><div className="flex flex-wrap items-center justify-between gap-4"><div><p className="eyebrow">The conversation</p><h2 className="mt-2 font-tanpearl text-3xl">A thought to share?</h2></div><button onClick={toggleLike} disabled={busy} className="btn-outline">{liked?'♥ Liked':'♡ Like'} · {likes}</button></div>
 {!user?<div className="paper-card mt-7 rounded-2xl p-6"><p className="font-tanpearl text-xl">Join the conversation</p><p className="mt-1 text-sm text-awy-espresso/65">A quick email sign-in keeps likes and comments connected to you. No password needed.</p>{sent?<p className="mt-4 text-sm">Check your inbox for your sign-in link.</p>:<form onSubmit={signIn} className="mt-4 flex flex-col gap-3 sm:flex-row"><input className="field" type="email" required placeholder="Your email address" value={email} onChange={e=>setEmail(e.target.value)}/><button className="btn-primary shrink-0" disabled={busy}>Email me a sign-in link</button></form>}</div>:<form onSubmit={postComment} className="mt-7"><p className="mb-3 text-sm text-awy-espresso/70">Signed in as {user.email}</p><textarea className="field min-h-28 resize-y" required maxLength={3000} value={comment} onChange={e=>setComment(e.target.value)} placeholder="Leave a kind thought or join the discussion…"/><button className="btn-primary mt-3" disabled={busy||!comment.trim()}>Post comment</button></form>}
 {notice&&<p role="status" className="mt-4 text-sm text-awy-mocha">{notice}</p>}<div className="mt-9 space-y-4">{comments.map(c=><article key={c.id} className="rounded-xl border-b border-awy-espresso/10 pb-4"><p className="text-sm leading-7">{c.body}</p><p className="mt-2 eyebrow">{c.author||'Reader'} · {new Date(c.created_at).toLocaleDateString()}</p></article>)}{!comments.length&&<p className="text-sm text-awy-espresso/55">No comments yet. You could be the first to leave a thought.</p>}</div>
 </section>
}
