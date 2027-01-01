import {AgentDefinition,TestCase,Provider,RunResult} from './index';
type Result=Omit<RunResult,'latencyMs'>;
type Fetcher=typeof fetch;
abstract class HttpProvider implements Provider {
 constructor(protected model:string,protected request:Fetcher=fetch,protected timeout=60000){if(!model.trim())throw Error('Model required');}
 protected async post(url:string,headers:Record<string,string>,body:unknown):Promise<any>{
 const r=await this.request(url,{method:'POST',headers:{'Content-Type':'application/json',...headers},body:JSON.stringify(body),signal:AbortSignal.timeout(this.timeout),redirect:'error'});
 if(!r.ok)throw Error('Provider HTTP '+r.status); return r.json();
 }
 protected result(output:unknown,inputTokens?:number,outputTokens?:number):Result {if(typeof output!=='string'||!output.trim())throw Error('Empty provider response');return {output,inputTokens,outputTokens};}
 abstract run(a:AgentDefinition,t:TestCase):Promise<Result>;
}
export class OpenAIProvider extends HttpProvider {
 constructor(model:string,private key:string,request?:Fetcher){super(model,request);if(!key)throw Error('API key required');}
 async run(a:AgentDefinition,t:TestCase){const r=await this.post('https://api.openai.com/v1/chat/completions',{Authorization:'Bearer '+this.key},{model:this.model,messages:[{role:'system',content:a.instructions},{role:'user',content:t.prompt}]});return this.result(r.choices?.[0]?.message?.content,r.usage?.prompt_tokens,r.usage?.completion_tokens);}
}
export class ClaudeProvider extends HttpProvider {
 constructor(model:string,private key:string,request?:Fetcher){super(model,request);if(!key)throw Error('API key required');}
 async run(a:AgentDefinition,t:TestCase){const r=await this.post('https://api.anthropic.com/v1/messages',{'x-api-key':this.key,'anthropic-version':'2023-06-01'},{model:this.model,max_tokens:2048,system:a.instructions,messages:[{role:'user',content:t.prompt}]});return this.result(r.content?.filter((x:any)=>x.type==='text').map((x:any)=>x.text).join('\n'),r.usage?.input_tokens,r.usage?.output_tokens);}
}
export class OllamaProvider extends HttpProvider {
 constructor(model:string,private base='http://127.0.0.1:11434',request?:Fetcher){super(model,request);const u=new URL(base);if(!['http:','https:'].includes(u.protocol)||!['127.0.0.1','localhost','[::1]'].includes(u.hostname)||u.username||u.password)throw Error('Only local Ollama allowed');}
 async run(a:AgentDefinition,t:TestCase){const r=await this.post(new URL('/api/chat',this.base).href,{}, {model:this.model,stream:false,messages:[{role:'system',content:a.instructions},{role:'user',content:t.prompt}]});return this.result(r.message?.content,r.prompt_eval_count,r.eval_count);}
}
