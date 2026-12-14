import {NextResponse} from 'next/server'
import {createHmac,timingSafeEqual} from 'node:crypto'
const cookieName='awy_admin_session'
function sign(value:string){return createHmac('sha256',process.env.ADMIN_DASHBOARD_PASSWORD||'').update(value).digest('hex')}
export async function POST(req:Request){const {password}=await req.json();const expected=process.env.ADMIN_DASHBOARD_PASSWORD;if(!expected)return NextResponse.json({error:'Admin access is not configured. Add ADMIN_DASHBOARD_PASSWORD to your environment.'},{status:503});const a=Buffer.from(String(password||''));const b=Buffer.from(expected);if(a.length!==b.length||!timingSafeEqual(a,b))return NextResponse.json({error:'That password is not correct.'},{status:401});const value=String(Date.now());const res=NextResponse.json({ok:true});res.cookies.set(cookieName,`${value}.${sign(value)}`,{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'strict',path:'/',maxAge:60*60*8});return res}
export async function DELETE(){const res=NextResponse.json({ok:true});res.cookies.set(cookieName,'',{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'strict',path:'/',maxAge:0});return res}
