import {get} from '@vercel/blob';
import {validSession,cookieName} from '../lib/master-auth.mjs';
export const certificateIds=['safeguarding-refresher-2026','grassroots-coaching-2026','safeguarding-awareness-2026'];
export async function coachingCatalog(){
 const result=await get('coaching/catalog.json',{access:'private',useCache:false});
 if(!result||result.statusCode!==200)throw Error('Coaching catalogue unavailable');
 const data=await new Response(result.stream).json();
 if(!Array.isArray(data.certificates)||data.certificates.some(c=>!certificateIds.includes(c.id)))throw Error('Invalid coaching catalogue');
 return data;
}
export function createCertificateHandler(read=get){return async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store, max-age=0');
 res.setHeader('X-Robots-Tag','noindex, nofollow');
 res.setHeader('X-Content-Type-Options','nosniff');
 if(!validSession(req.cookies?.[cookieName]))return res.status(401).json({error:'Admin login required.'});
 if(req.method!=='GET'){res.setHeader('Allow','GET');return res.status(405).json({error:'Method not allowed'});}
 const id=req.query.id;
 if(typeof id!=='string'||!certificateIds.includes(id))return res.status(404).json({error:'Certificate not found.'});
 try{
  const result=await read(`coaching/certificates/${id}.pdf`,{access:'private'});
  if(!result||result.statusCode!==200)return res.status(404).json({error:'Certificate not found.'});
  const bytes=Buffer.from(await new Response(result.stream).arrayBuffer());
  res.setHeader('Content-Type','application/pdf');
  res.setHeader('Content-Disposition',`${req.query.download==='1'?'attachment':'inline'}; filename="${id}.pdf"`);
  return res.status(200).send(bytes);
 }catch{return res.status(503).json({error:'The certificate archive is temporarily unavailable. Please try again.'});}
};}
