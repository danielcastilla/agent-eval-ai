# AgentEval AI v0.2.0
Community evaluation engine (TypeScript, Node 22). License pending. 
## Quick start
```sh
npm install
npm test
ollama pull qwen2.5:7b
npm run eval -- examples/SKILL.md examples/suite.json ollama qwen2.5:7b
```
For OpenAI or Claude, set OPENAI_API_KEY or ANTHROPIC_API_KEY in your environment and supply a supported model ID. Optional final arguments select a judge provider and model. Evidence tests require a judge. Remote providers incur API costs and receive skill/test content; use synthetic or authorized data. Ollama is restricted to loopback.
## Scope
Text-only model simulation of skills, not actual ChatGPT/Claude tool execution. Exact-match, substring, latency, optional semantic and evidence-grounding metrics. Judge results are heuristic and susceptible to injection. Missing metrics are excluded; security/injection failures block approval; threshold 80 per case. No independent factual verification, tool sandbox, MCP execution, billing or production security certification. CLI exits 0 pass, 1 fail, 2 configuration error. Mock tests do not validate live provider compatibility. No API keys committed.
