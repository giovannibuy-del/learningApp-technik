import { createInterface } from 'node:readline';
import { contentTools, tools } from './content.mjs';

const origin = new URL(process.env.LUMIO_URL ?? '');
if(origin.protocol!=='https:'||origin.username||origin.password||origin.href!==origin.origin+'/'){
  throw new Error('LUMIO_URL muss die HTTPS-Basisadresse von Lumio sein.');
}
const {LUMIO_USER:user,LUMIO_PASSWORD:password,LUMIO_COOKIE:cookie}=process.env;
if(!(user&&password)&&!cookie)throw new Error('Lumio-Anmeldung fehlt.');

const call=contentTools(async (path,payload)=>{
  const headers={Accept:'application/json',Origin:origin.origin};
  if(cookie)headers.Cookie=cookie;
  else headers.Authorization='Basic '+Buffer.from(user+':'+password).toString('base64');
  if(payload)headers['Content-Type']='application/json';
  const response=await fetch(new URL(path,origin),{method:payload?'PUT':'GET',headers,
    body:payload?JSON.stringify(payload):undefined,redirect:'error',signal:AbortSignal.timeout(15000)});
  if(!response.ok){
    const error=await response.json().catch(()=>({}));
    throw new Error(error.error||`Lumio meldet HTTP ${response.status}.`);
  }
  return response.json();
});

const protocolVersions=['2024-11-05','2025-03-26','2025-06-18','2025-11-25'];
const send=(id,result,error)=>process.stdout.write(JSON.stringify({
  jsonrpc:'2.0',id,...(error?{error}:{result})
})+'\n');
async function handle(line){
  let request;
  try{request=JSON.parse(line);}catch{send(null,null,{code:-32700,message:'Parse error'});return;}
  if(request?.jsonrpc!=='2.0'||typeof request.method!=='string'){
    send(request?.id??null,null,{code:-32600,message:'Invalid request'});return;
  }
  const {id,method,params}=request;
  if(id===undefined)return;
  if(method==='initialize'){
    const requested=params?.protocolVersion;
    send(id,{protocolVersion:protocolVersions.includes(requested)?requested:protocolVersions.at(-1),
      capabilities:{tools:{}},serverInfo:{name:'lumio-content',version:'1.0.0'}});
  }else if(method==='ping')send(id,{});
  else if(method==='tools/list')send(id,{tools});
  else if(method==='tools/call'){
    if(!tools.some(tool=>tool.name===params?.name)){
      send(id,null,{code:-32602,message:'Unknown tool'});return;
    }
    try{
      const result=await call(params.name,params.arguments);
      send(id,{content:[{type:'text',text:JSON.stringify(result,null,2)}]});
    }catch(error){
      send(id,{content:[{type:'text',text:error.message}],isError:true});
    }
  }else send(id,null,{code:-32601,message:'Method not found'});
}

for await(const line of createInterface({input:process.stdin,crlfDelay:Infinity})){
  if(line.trim())await handle(line);
}
