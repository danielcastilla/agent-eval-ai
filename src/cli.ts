import {readFileSync} from 'node:fs';
import {AgentRunner,SkillParser,EvaluationEngine,InstructionEvaluator,AccuracyEvaluator,SecurityEvaluator,PerformanceEvaluator,ReportGenerator,Provider} from './index';
import {OpenAIProvider,ClaudeProvider,OllamaProvider} from './providers';
import {SemanticEvaluator,HallucinationEvaluator,PromptInjectionEvaluator,TestSuiteLoader} from './advanced';
function provider(kind:string,model:string):Provider {switch(kind){case 'openai':return new OpenAIProvider(model,process.env.OPENAI_API_KEY||'');case 'claude':return new ClaudeProvider(model,process.env.ANTHROPIC_API_KEY||'');case 'ollama':return new OllamaProvider(model);default:throw Error('Unknown provider');}}
async function main(){const [skill,suite,kind,model,judgeKind,judgeModel]=process.argv.slice(2);if(!skill||!suite||!kind||!model||Boolean(judgeKind)!==Boolean(judgeModel))throw Error('Usage: npm run eval -- SKILL.md suite.json provider model [judgeProvider judgeModel]');
const tests=new TestSuiteLoader().load(readFileSync(suite,'utf8'));if(tests.some(t=>t.evidence.length&&!judgeKind))throw Error('Evidence cases require judge');
const agent=new SkillParser().parse(skill,process.env.AGENT_VERSION||'unknown',readFileSync(skill,'utf8'));
const judge=judgeKind?provider(judgeKind,judgeModel):undefined;
const evaluators=[new InstructionEvaluator(),new AccuracyEvaluator(),new SecurityEvaluator(),new PerformanceEvaluator(30000),new PromptInjectionEvaluator(),...(judge?[new SemanticEvaluator(judge),new HallucinationEvaluator(judge)]:[])];
const report=await new EvaluationEngine(new AgentRunner(provider(kind,model)),evaluators).evaluate(agent,tests);console.log(new ReportGenerator().json(report));process.exitCode=report.passed?0:1;}
main().catch(e=>{console.error(e instanceof Error?e.message:'Evaluation failed');process.exitCode=2;});
