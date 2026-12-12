import { execFile } from 'node:child_process';
import { accessSync, constants } from 'node:fs';

export function createCodeMailer(env, origin) {
  const from=env.LUMIO_MAIL_FROM;
  const command=env.LUMIO_SENDMAIL||'/usr/sbin/sendmail';
  if (!from) return undefined;
  if (!/^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(from)) throw new Error('LUMIO_MAIL_FROM muss eine Absenderadresse sein.');
  try { accessSync(command, constants.X_OK); }
  catch { console.error('Lumio: Konfiguriertes Mailprogramm fehlt.'); return undefined; }
  return (email,code)=>new Promise((resolve,reject)=>{
    const child=execFile(command,['-t','-oi'],{timeout:15000},error=>error?reject(error):resolve());
    child.stdin.on('error',reject);
    child.stdin.end(`From: ${from}\nTo: ${email}\nSubject: Dein Lumio-Einmalcode\nContent-Type: text/plain; charset=UTF-8\n\nDein Einmalcode fuer Lumio lautet:\n\n${code}\n\nEr ist 10 Minuten gueltig und kann einmal verwendet werden.\nAnmeldung: ${origin.origin}/anmelden\n`);
  });
}
