import { execFile } from 'node:child_process';
import { accessSync, constants } from 'node:fs';

export function createCodeMailer(env, origin, request=fetch) {
  const account=env.LUMIO_CF_MAIL_ACCOUNT_ID;
  const token=env.LUMIO_CF_MAIL_API_TOKEN;
  const from=env.LUMIO_MAIL_FROM;
  const command=env.LUMIO_SENDMAIL||'/usr/sbin/sendmail';
  if (!from) return undefined;
  if (!/^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(from)) throw new Error('LUMIO_MAIL_FROM muss eine Absenderadresse sein.');
  const subject='Dein Lumio-Einmalcode';
  const message=code=>`Dein Einmalcode für Lumio lautet:\n\n${code}\n\nEr ist 10 Minuten gültig und kann einmal verwendet werden.\nAnmeldung: ${origin.origin}/anmelden\n`;
  if (account||token) {
    if (!/^[a-f0-9]{32}$/i.test(account||'')||!token) {
      console.error('Lumio: Cloudflare Email Sending ist unvollständig konfiguriert.');
      return undefined;
    }
    return async (email,code)=>{
      const response=await request(`https://api.cloudflare.com/client/v4/accounts/${account}/email/sending/send`,{
        method:'POST',
        headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
        body:JSON.stringify({from,to:email,subject,text:message(code)}),
        redirect:'error',
        signal:AbortSignal.timeout(15000)
      });
      const data=await response.json();
      if (!response.ok||data.success!==true||
        ![...(data.result?.delivered??[]),...(data.result?.queued??[])].some(address=>address.toLowerCase()===email.toLowerCase())) {
        const errorCode=data.errors?.find(error=>Number.isInteger(error.code))?.code;
        console.error('Lumio: Cloudflare Email Sending abgelehnt (HTTP %d%s).',response.status,errorCode?`, Code ${errorCode}`:'');
        throw new Error('Cloudflare hat die E-Mail nicht angenommen.');
      }
    };
  }
  try { accessSync(command, constants.X_OK); }
  catch { console.error('Lumio: Konfiguriertes Mailprogramm fehlt.'); return undefined; }
  return (email,code)=>new Promise((resolve,reject)=>{
    const child=execFile(command,['-t','-oi'],{timeout:15000},error=>error?reject(error):resolve());
    child.stdin.on('error',reject);
    child.stdin.end(`From: ${from}\nTo: ${email}\nSubject: ${subject}\nContent-Type: text/plain; charset=UTF-8\n\n${message(code)}`);
  });
}
