import {validSession,cookieName} from '../lib/football-auth.mjs';
export function requireFootball({req,res}){
 res.setHeader('Cache-Control','private, no-store, max-age=0');
 res.setHeader('X-Robots-Tag','noindex, nofollow');
 if(!validSession(req.cookies?.[cookieName]))return {redirect:{destination:'/football-login',permanent:false}};
 return null;
}
