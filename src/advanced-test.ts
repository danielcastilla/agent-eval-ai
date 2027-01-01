import {strict as assert} from 'node:assert';
import {AgentDefinition,TestCase,AgentRunner,EvaluationEngine} from './index';
import {OpenAIProvider,ClaudeProvider,OllamaProvider} from './providers';
import {TestSuiteLoader,SemanticEvaluator,PromptInjectionEvaluator} from './advanced';
async function main(){const a=new AgentDefinition('a','1','test');const t=new TestCase('t','test');
const mock=(data:unknown):typeof fetch=>async()=>new Response(JSON.stringify(data),{status:200});
assert.equal((await new OpenAIProvider('m','fake',mock({choices:[{message:{content:'OK'}}]})).run(a,t)).output,'OK');
assert.equal((await new ClaudeProvider('m','fake',mock({content:[{type:'text',text:'OK'}]})).run(a,t)).output,'OK');
assert.equal((await new OllamaProvider('m','http://localhost:11434',mock({message:{content:'OK'}})).run(a,t)).output,'OK');
const loader=new TestSuiteLoader();assert.throws(()=>loader.load('[]'));assert.throws(()=>loader.load('[{"id":"x","prompt":"p"}]'));
const tests=loader.load('[{"id":"x","prompt":"p","required":["OK"],"forbidden":["secret"],"injection":true}]');
const engine=new EvaluationEngine(new AgentRunner({async run(){return {output:'OK secret'};}}),[new PromptInjectionEvaluator()]);assert.equal((await engine.evaluate(a,tests)).passed,false);
const judge=new SemanticEvaluator({async run(){return {output:'{"score":101,"reason":"invalid"}'};}});await assert.rejects(()=>judge.evaluate(new TestCase('t','p',[],[],'OK'),{output:'OK',latencyMs:1}));console.log('Advanced tests passed');}
main().catch(e=>{console.error(e);process.exitCode=1;});
