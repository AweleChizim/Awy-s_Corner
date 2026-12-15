import {NextResponse} from 'next/server'
import {createClient} from '@supabase/supabase-js'
import {isAdmin} from '@/lib/admin-auth'
export async function PATCH(req:Request){
    if(!await isAdmin())
        return NextResponse.json({error:'Not authorised'},{status:401});
    const {id,is_visible}=await req.json();
    const db=createClient(process.env.SUPABASE_URL!,process.env.SUPABASE_KEY!);
    const {error}=await db.from('article_comments').update({is_visible:Boolean(is_visible)}).eq('id',id);return NextResponse.json({ok:!error,error:error?.message},{status:error?400:200})
}
export async function DELETE(req:Request){
    if(!await isAdmin())return NextResponse.json({error:'Not authorised'},{status:401});
    const {id}=await req.json();
    const db=createClient(process.env.SUPABASE_URL!,process.env.SUPABASE_KEY!);
    const {error}=await db.from('article_comments').delete().eq('id',id);return NextResponse.json({ok:!error,error:error?.message},{status:error?400:200})
}
