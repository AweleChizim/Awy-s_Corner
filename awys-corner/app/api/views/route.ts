import {NextResponse} from 'next/server'
import {createClient} from '@supabase/supabase-js'
export async function POST(req:Request){
    const secret=process.env.SUPABASE_KEY;
    if(!process.env.SUPABASE_URL||!secret)
        return NextResponse.json({ok:true});
    try{
        const {slug}=await req.json();if(typeof slug!=='string'||slug.length>200)
            return NextResponse.json({error:'Invalid slug'},{status:400});
        const db=createClient(process.env.SUPABASE_URL,secret,{auth:{persistSession:false}});
        const {error}=await db.from('article_views').insert({article_slug:slug});
        
        if(error)console.error('View tracking:',error.message);
        
        return NextResponse.json({ok:!error})
    }catch{
        return NextResponse.json({error:'Invalid request'},{status:400})
    }
}
