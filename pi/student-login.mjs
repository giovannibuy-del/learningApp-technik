import { createHash, randomBytes } from 'node:crypto';

const cookieName = '__Host-lumio-class';
const duration = 8 * 3600;
export const hash = value => createHash('sha256').update(value).digest('hex');
export const newToken = () => randomBytes(24).toString('base64url');
const tokenOK = value => /^[A-Za-z0-9_-]{32}$/.test(value ?? '');

export function createStudentLogin(db, origin, sendLoginCode) {
  db.exec(`CREATE TABLE IF NOT EXISTS student_codes (
    code_hash TEXT PRIMARY KEY, member_id TEXT NOT NULL UNIQUE REFERENCES members(id) ON DELETE CASCADE);
    CREATE TABLE IF NOT EXISTS student_sessions (
      token_hash TEXT PRIMARY KEY, member_id TEXT NOT NULL REFERENCES members(id) ON DELETE CASCADE, expires INTEGER NOT NULL);
    CREATE INDEX IF NOT EXISTS student_session_expires ON student_sessions(expires);
    CREATE TABLE IF NOT EXISTS student_recovery (
      member_id TEXT PRIMARY KEY REFERENCES members(id) ON DELETE CASCADE, email TEXT NOT NULL UNIQUE);
    CREATE TABLE IF NOT EXISTS student_mail_codes (
      member_id TEXT PRIMARY KEY REFERENCES members(id) ON DELETE CASCADE,
      code_hash TEXT NOT NULL UNIQUE, expires INTEGER NOT NULL, requested INTEGER NOT NULL);`);
  const byCode = db.prepare(`SELECT m.id FROM student_codes c JOIN members m ON m.id=c.member_id
    WHERE c.code_hash=? AND m.role='user' AND m.active=1`);
  const byEmail = db.prepare(`SELECT r.member_id FROM student_recovery r JOIN members m ON m.id=r.member_id
    JOIN student_codes c ON c.member_id=m.id WHERE r.email=? AND m.active=1 AND m.role='user'`);
  const issueMail = db.prepare(`INSERT INTO student_mail_codes VALUES(?,?,?,?)
    ON CONFLICT(member_id) DO UPDATE SET code_hash=excluded.code_hash,expires=excluded.expires,requested=excluded.requested
    WHERE student_mail_codes.requested<=excluded.requested-120`);
  const takeMail = db.prepare(`DELETE FROM student_mail_codes WHERE code_hash=? AND expires>? AND member_id IN (
    SELECT m.id FROM members m JOIN student_recovery r ON r.member_id=m.id WHERE m.active=1 AND m.role='user')
    RETURNING member_id AS id`);
  const dropMail = db.prepare('DELETE FROM student_mail_codes WHERE member_id=? AND code_hash=?');
  let recentMail = [];
  const bySession = db.prepare(`SELECT m.email FROM student_sessions s JOIN members m ON m.id=s.member_id
    WHERE s.token_hash=? AND s.expires>? AND m.role='user' AND m.active=1`);
  const prune = db.prepare('DELETE FROM student_sessions WHERE expires<=?');
  const insert = db.prepare('INSERT INTO student_sessions VALUES (?,?,?)');
  const revoke = db.prepare('DELETE FROM student_sessions WHERE token_hash=?');
  const now = () => Math.floor(Date.now()/1000);
  const readCookie = raw => {
    const matches = String(raw ?? '').split(';').map(x=>x.trim()).filter(x=>x.startsWith(cookieName+'='));
    return matches.length===1 ? matches[0].slice(cookieName.length+1) : null;
  };
  const cookie = (value, seconds) => `${cookieName}=${value}; Path=/; Max-Age=${seconds}; HttpOnly; Secure; SameSite=Lax`;
  const headers = {'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',
    'Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"};
  const page = (out, error=false, method='GET', requested=false) => out.writeHead(error?401:200,{...headers,'Content-Type':'text/html; charset=utf-8'}).end(method==='HEAD'?undefined:`<!doctype html><html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Lumio Technik · Kurszugang</title><style>html{color-scheme:dark}body{background:#0b1319;color:#e2edf3;font:16px system-ui;min-height:95vh;display:grid;place-items:center;margin:0;padding:18px;box-sizing:border-box}main{width:min(100%,385px);border:1px solid #2d4350;border-radius:12px;background:#14212a;padding:25px;box-sizing:border-box}b,a{color:#63e5c1}label,input,button{display:block;width:100%;box-sizing:border-box}input,button{font:inherit;padding:10px;margin-top:7px;border-radius:6px}button{color:#10251f;background:#63e5c1;border:0;font-weight:700;margin-top:16px}p{line-height:1.45}.error{color:#ffd19c}</style><main><b>&gt;_ Lumio Technik</b><h1>Kurszugang</h1><p>Gib deinen persönlichen Lumio-Code ein.</p>${error?'<p class="error" role="alert">Der Code ist ungültig oder wurde deaktiviert.</p>':''}<form method="post" action="/anmelden"><label for="code">Zugangscode</label><input id="code" name="code" type="password" autocomplete="current-password" maxlength="96" required><button>Anmelden</button></form>${sendLoginCode?`<details ${requested?'open':''}><summary>Code per E-Mail anfordern</summary>
    ${requested?'<p role="status">Wenn die Adresse für den Kurszugang hinterlegt ist, erhältst du einen Einmalcode per E-Mail.</p>':''}
    <form method="post" action="/code-anfordern"><label for="recovery-email">Hinterlegte E-Mail-Adresse</label>
    <input id="recovery-email" name="email" type="email" autocomplete="email" maxlength="254" required>
    <button>Einmalcode anfordern</button></form></details>`:''}</main></html>`);
  const redirect = (out, location, nextCookie) => out.writeHead(303,{...headers,Location:location,...(nextCookie?{'Set-Cookie':nextCookie}:{})}).end();

  async function login(req, out, url) {
    if (!['/anmelden','/abmelden','/code-anfordern'].includes(url.pathname) || (url.pathname==='/code-anfordern'&&!sendLoginCode)) return false;
    if (req.method==='GET' || req.method==='HEAD') {
      if (url.pathname==='/anmelden') page(out,false,req.method);
      else redirect(out,'/');
      return true;
    }
    if (req.method!=='POST' || req.headers.origin!==origin.origin) {
      out.writeHead(403,headers).end();
      return true;
    }
    if (url.pathname==='/abmelden') {
      const current = readCookie(req.headers.cookie);
      if (tokenOK(current)) revoke.run(hash(current));
      redirect(out,'/anmelden',cookie('',0));
      return true;
    }
    if (!req.headers['content-type']?.startsWith('application/x-www-form-urlencoded')) {
      out.writeHead(415,headers).end();
      return true;
    }
    const chunks=[];
    let length=0;
    for await (const chunk of req.iterator({destroyOnReturn:false})) {
      length+=chunk.length;
      if (length>1024) {
        out.writeHead(413,{...headers,Connection:'close'}).end();
        return true;
      }
      chunks.push(chunk);
    }
    const fields=new URLSearchParams(Buffer.concat(chunks).toString());
    if(url.pathname==='/code-anfordern'){
      const email=fields.get('email')?.trim().toLowerCase();
      const time=now();
      recentMail=recentMail.filter(sent=>sent>time-60);
      const member=email&&email.length<=254&&byEmail.get(email);
      if(member&&recentMail.length<25){
        const code=newToken(),digest=hash(code);
        if(issueMail.run(member.member_id,digest,time+600,time).changes){
          recentMail.push(time);
          Promise.resolve().then(()=>sendLoginCode(email,code)).catch(()=>{
            dropMail.run(member.member_id,digest);
            console.error('Lumio: Einmalcode konnte nicht per E-Mail versandt werden.');
          });
        }
      }
      page(out,false,'POST',true);
      return true;
    }
    const code=fields.get('code')?.trim();
    const member=tokenOK(code)?byCode.get(hash(code))??takeMail.get(hash(code),now()):undefined;
    if (!member) {
      page(out,true);
      return true;
    }
    const token=newToken(), time=now();
    const previous=readCookie(req.headers.cookie);
    if(tokenOK(previous))revoke.run(hash(previous));
    prune.run(time);
    insert.run(hash(token),member.id,time+duration);
    redirect(out,'/',cookie(token,duration));
    return true;
  }

  function authenticate(req, out, url) {
    const token=readCookie(req.headers.cookie);
    const email=tokenOK(token)?bySession.get(hash(token),now())?.email:undefined;
    if (email) return email;
    if (url.pathname==='/' && (req.method==='GET'||req.method==='HEAD')) redirect(out,'/anmelden');
    else out.writeHead(401,headers).end();
    return null;
  }
  return {login,authenticate};
}
