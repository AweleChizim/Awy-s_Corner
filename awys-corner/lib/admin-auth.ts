import {cookies} from 'next/headers'
import {createHmac,timingSafeEqual} from 'node:crypto'
export async function isAdmin(){const secret=process.env.ADMIN_DASHBOARD_PASSWORD;if(!secret)return false;const raw=(await cookies()).get('awy_admin_session')?.value;if(!raw)return false;const [stamp,signature]=raw.split('.');if(!stamp||!signature||Date.now()-Number(stamp)>8*60*60*1000||Number(stamp)>Date.now())return false;const expected=createHmac('sha256',secret).update(stamp).digest('hex');const a=Buffer.from(signature),b=Buffer.from(expected);return a.length===b.length&&timingSafeEqual(a,b)}
