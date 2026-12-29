import { GoogleGenAI } from '@google/genai';
import { marked } from 'marked';
import {
  AiChatMessage,
  DebugStep,
  ExecutionCodeArtifact
} from '../types/ide';
import { loadCustomApiKey } from './storage';

export const DEFAULT_GEMINI_MODEL = 'gemini-3.6-flash';

const ENV_GEMINI_KEY: string = (() => {
  try {
    return process.env.GEMINI_API_KEY || process.env.API_KEY || '';
  } catch {
    return '';
  }
})();

export function hasEnvApiKey(): boolean {
  return Boolean(ENV_GEMINI_KEY && ENV_GEMINI_KEY !== 'undefined');
}

export function hasConfiguredApiKey(): boolean {
  return hasEnvApiKey() || Boolean(loadCustomApiKey());
}

function getClient(): GoogleGenAI {
  const envKey = ENV_GEMINI_KEY && ENV_GEMINI_KEY !== 'undefined' ? ENV_GEMINI_KEY : '';
  const apiKey = envKey || loadCustomApiKey();

  if (!apiKey) {
    throw new Error(
      'Gemini API key is not configured. Set GEMINI_API_KEY in your environment (.env.local / Vercel) or enter a session key in IDE Settings.'
    );
  }

  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build'
      }
    }
  });
}

export interface PythonExecutionResponse {
  markdownHtml: string;
  rawMarkdown: string;
  codeArtifacts: ExecutionCodeArtifact[];
  executionOutcome?: string;
  executionOutput?: string;
  latencyMs: number;
}

export async function runPythonOrPrompt(
  userText: string,
  model: string = DEFAULT_GEMINI_MODEL
): Promise<PythonExecutionResponse> {
  const ai = getClient();
  const start = performance.now();

  const response = await ai.models.generateContent({
    model: model || DEFAULT_GEMINI_MODEL,
    contents: userText,
    config: {
      tools: [{ codeExecution: {} }]
    }
  });

  const latencyMs = Math.max(1, Math.round(performance.now() - start));
  const parts = response.candidates?.[0]?.content?.parts || [];
  const markdownChunks: string[] = [];
  const codeArtifacts: ExecutionCodeArtifact[] = [];
  let executionOutcome: string | undefined;
  let executionOutput: string | undefined;

  if (parts.length > 0) {
    for (const part of parts) {
      if (part.text) {
        markdownChunks.push(part.text);
      }
      if (part.executableCode?.code) {
        codeArtifacts.push({
          language: part.executableCode.language?.toLowerCase() || 'python',
          code: part.executableCode.code
        });
      }
      if (part.codeExecutionResult) {
        executionOutcome = part.codeExecutionResult.outcome;
        executionOutput = part.codeExecutionResult.output || 'No output produced.';
      }
    }
  } else if (response.text) {
    markdownChunks.push(response.text);
  }

  const rawMarkdown = markdownChunks.join('\n\n').trim();
  const markdownHtml = rawMarkdown ? await marked.parse(rawMarkdown) : '';

  return {
    markdownHtml,
    rawMarkdown,
    codeArtifacts,
    executionOutcome,
    executionOutput,
    latencyMs
  };
}

export async function executeUnitTestsInSandbox(
  sourceCode: string,
  testCode: string,
  model: string = DEFAULT_GEMINI_MODEL
): Promise<PythonExecutionResponse> {
  const combinedPrompt = `Execute the following Python source code and unittest suite directly in the Python code execution sandbox without altering assertions, and print the complete unittest test runner output.

Source module code:
\`\`\`python
${sourceCode}
\`\`\`

Unit test suite:
\`\`\`python
${testCode}
\`\`\`

Run both together cleanly so any imports resolve in a single Python execution and print all test results.`;

  return runPythonOrPrompt(combinedPrompt, model);
}

export async function suggestCodeImprovements(
  codeText: string,
  model: string = DEFAULT_GEMINI_MODEL
): Promise<{ markdownHtml: string; rawMarkdown: string; latencyMs: number }> {
  const ai = getClient();
  const start = performance.now();

  const analysisPrompt = `You are an expert Python performance and code quality auditor. Analyze the following user input/code:

\`\`\`python
${codeText}
\`\`\`

Please provide a structured code review formatted in Markdown with:
1. **Potential Bugs & Edge Cases**: Point out any syntax errors, logical bugs, missing imports, unhandled exceptions, or off-by-one errors.
2. **Performance & Memory Optimization**: Explain speed bottlenecks, algorithm efficiency (Big O time/space complexity), and memory improvements.
3. **Optimized Python Code**: Provide the clean, refactored, and production-ready Python snippet in a \`\`\`python code block.
4. **Key Takeaways & Best Practices**: 2-3 concise summary tips for maintaining clean code.`;

  const response = await ai.models.generateContent({
    model: model || DEFAULT_GEMINI_MODEL,
    contents: analysisPrompt
  });

  const latencyMs = Math.max(1, Math.round(performance.now() - start));
  const rawMarkdown = response.text?.trim() || 'No response returned from Gemini code advisor.';
  const markdownHtml = await marked.parse(rawMarkdown);
  return { markdownHtml, rawMarkdown, latencyMs };
}

export async function profileScriptPerformance(
  codeText: string,
  model: string = DEFAULT_GEMINI_MODEL
): Promise<{ markdownHtml: string; rawMarkdown: string; latencyMs: number }> {
  const ai = getClient();
  const start = performance.now();

  const profilePrompt = `You are a Principal Performance Engineer & Algorithmic Analyst. Analyze the performance, runtime efficiency, memory usage, and algorithmic bottlenecks of the following Python script:

\`\`\`python
${codeText}
\`\`\`

Please provide a structured, highly scannable Performance Profile in Markdown with:
1. **Algorithmic Complexity Summary**:
   - **Time Complexity**: Big-O notation (e.g. O(N), O(N log N), O(N^2)) with brief explanation.
   - **Space Complexity**: Big-O notation for auxiliary memory usage.
2. **Potential Bottlenecks**:
   - Identify expensive loops, redundant computations, inefficient data structures (e.g. repeated list lookups vs sets), or unbounded recursion.
   - Assign severity for each bottleneck (High, Medium, Low).
3. **Performance Optimization Recommendations**:
   - Specific actionable techniques (e.g., vectorization, memoization, generator expressions, list comprehensions, or built-in functions).
4. **Refactored High-Performance Python Code**:
   - Provide the fully optimized Python code snippet in a \`\`\`python code block.
5. **Estimated Speedup & Benchmark Impact**:
   - Estimated relative performance improvement.`;

  const response = await ai.models.generateContent({
    model: model || DEFAULT_GEMINI_MODEL,
    contents: profilePrompt
  });

  const latencyMs = Math.max(1, Math.round(performance.now() - start));
  const rawMarkdown = response.text?.trim() || 'No response returned from Gemini performance profiler.';
  const markdownHtml = await marked.parse(rawMarkdown);
  return { markdownHtml, rawMarkdown, latencyMs };
}

export async function generateUnitTestSuite(
  codeText: string,
  model: string = DEFAULT_GEMINI_MODEL
): Promise<{
  markdownHtml: string;
  rawMarkdown: string;
  extractedTestCode: string;
  latencyMs: number;
}> {
  const ai = getClient();
  const start = performance.now();

  const unitTestPrompt = `You are a senior Python QA & Test Automation Architect. Generate a complete, executable Python unit test suite for the following code or function:

\`\`\`python
${codeText}
\`\`\`

Requirements:
1. Use Python's built-in \`unittest\` framework.
2. Write unit tests covering:
   - Happy paths / typical inputs
   - Edge cases (e.g. empty lists, negative numbers, zeros, boundary values)
   - Invalid input types / exception handling (\`assertRaises\`)
3. Make the test suite standalone so it can be executed directly with \`if __name__ == '__main__': unittest.main()\`.
4. Provide a short breakdown explanation of test strategy and test cases prior to the code block.`;

  const response = await ai.models.generateContent({
    model: model || DEFAULT_GEMINI_MODEL,
    contents: unitTestPrompt
  });

  const latencyMs = Math.max(1, Math.round(performance.now() - start));
  const rawMarkdown = response.text?.trim() || 'No response returned from Gemini test generator.';
  const markdownHtml = await marked.parse(rawMarkdown);

  const match = rawMarkdown.match(/```(?:python)?\s*\n([\s\S]*?)```/i);
  const extractedTestCode = match ? match[1].trim() : '';

  return { markdownHtml, rawMarkdown, extractedTestCode, latencyMs };
}

export async function formatPythonCodeWithAi(
  codeText: string,
  model: string = DEFAULT_GEMINI_MODEL
): Promise<{ formattedCode: string; latencyMs: number }> {
  const ai = getClient();
  const start = performance.now();

  const formatPrompt = `You are a Python code formatting engine. Reformat, re-indent, and clean up the following Python code according to standard PEP 8 rules.

Code to format:
\`\`\`python
${codeText}
\`\`\`

CRITICAL INSTRUCTIONS:
1. Return ONLY the formatted Python code.
2. Do NOT add any surrounding markdown commentary, explanations, or chatter.
3. Keep the code strictly functional and equivalent to the original logic, only improving PEP 8 indentation, spacing, quote consistency, and naming style where appropriate.
4. If the input is a prompt or pseudocode rather than Python, convert it into clean, idiomatic Python code.`;

  const response = await ai.models.generateContent({
    model: model || DEFAULT_GEMINI_MODEL,
    contents: formatPrompt
  });

  const latencyMs = Math.max(1, Math.round(performance.now() - start));
  let cleanedCode = (response.text || '').trim();
  if (cleanedCode.startsWith('```')) {
    cleanedCode = cleanedCode
      .replace(/^```(?:python)?\n?/i, '')
      .replace(/\n?```$/i, '')
      .trim();
  }

  if (!cleanedCode) {
    throw new Error('Formatter returned empty output.');
  }

  return { formattedCode: cleanedCode, latencyMs };
}

export async function generateVirtualDebugTrace(
  codeToDebug: string,
  model: string = DEFAULT_GEMINI_MODEL
): Promise<{ steps: DebugStep[]; latencyMs: number }> {
  const ai = getClient();
  const start = performance.now();

  const debugPrompt = `You are a Python execution trace engine. Analyze the following Python code and produce a detailed line-by-line step virtual execution trace with local variable states after every line.

Code to trace:
\`\`\`python
${codeToDebug}
\`\`\`

Return a JSON object with a single key "steps" containing an array of step objects.
Each step object MUST match this JSON structure:
{
  "steps": [
    {
      "stepNumber": 1,
      "lineNumber": 1,
      "codeLine": "x = 10",
      "scope": "<module>",
      "explanation": "Initializes integer variable 'x' with value 10",
      "variables": [
        { "name": "x", "type": "int", "value": "10", "isChanged": true }
      ],
      "output": ""
    }
  ]
}

Instructions:
- "stepNumber": sequential integer starting at 1.
- "lineNumber": 1-based line number in source code being executed.
- "codeLine": exact statement executed at this step.
- "scope": function name or "<module>".
- "explanation": concise description of what happened in this step.
- "variables": list of ALL local variables in scope at this step. Mark "isChanged": true if variable was assigned or mutated in this specific step.
- "output": any string printed to stdout in or up to this step.
- Include steps for loops, conditionals, function calls, and assignments. Max 25 key steps if long loop.
`;

  const response = await ai.models.generateContent({
    model: model || DEFAULT_GEMINI_MODEL,
    contents: debugPrompt,
    config: {
      responseMimeType: 'application/json'
    }
  });

  const latencyMs = Math.max(1, Math.round(performance.now() - start));
  const raw = (response.text || '').trim();
  if (!raw) {
    throw new Error('No debug trace generated.');
  }

  let jsonText = raw;
  if (jsonText.startsWith('```')) {
    jsonText = jsonText
      .replace(/^```(?:json)?\n?/i, '')
      .replace(/\n?```$/i, '')
      .trim();
  }

  const parsed = JSON.parse(jsonText);
  const steps: DebugStep[] = Array.isArray(parsed?.steps)
    ? parsed.steps
    : Array.isArray(parsed)
      ? parsed
      : [];

  if (steps.length === 0) {
    throw new Error('Invalid trace format returned.');
  }

  return { steps, latencyMs };
}

export async function askGeminiAssistant(params: {
  userPrompt: string;
  activeCode: string;
  activeFilename: string;
  includeCodeContext: boolean;
  mode: NonNullable<AiChatMessage['mode']>;
  history: AiChatMessage[];
  model?: string;
}): Promise<{ rawMarkdown: string; html: string; latencyMs: number }> {
  const ai = getClient();
  const start = performance.now();

  const recentTurns = params.history
    .slice(-6)
    .map((m) => `${m.role === 'user' ? 'Developer' : 'AQENIX AI'}: ${m.content}`)
    .join('\n\n');

  const modeDirectives: Record<NonNullable<AiChatMessage['mode']>, string> = {
    chat: 'Answer the developer clearly and concisely. Include runnable ```python code blocks when helpful.',
    explain:
      'Explain how this Python code works step by step, covering data flow, edge cases, and key concepts so both beginners and experienced engineers can follow clearly.',
    bugs: 'Audit this Python code carefully for syntax errors, runtime exceptions, subtle logic bugs, edge cases, and potential anti-patterns. Provide fixed ```python code if bugs exist.',
    improve:
      'Suggest concrete Pythonic improvements for readability, structure, error handling, and algorithmic efficiency, and provide a complete refactored ```python snippet.',
    example:
      'Generate a clean, well-structured, runnable Python 3.11 example matching the request with brief comments and example output.',
    profile:
      'Analyze time and space complexity (Big-O), bottlenecks, and provide an optimized Python implementation.'
  };

  const contextSection = params.includeCodeContext
    ? `\nActive editor file (${params.activeFilename}):\n\`\`\`python\n${params.activeCode || '# (empty file)'}\n\`\`\`\n`
    : '';

  const historySection = recentTurns
    ? `\nRecent conversation:\n${recentTurns}\n`
    : '';

  const fullPrompt = `You are AQENIX AI, an intelligent Python 3.11 software engineering assistant powered by Gemini.
Task guidance: ${modeDirectives[params.mode]}
${contextSection}${historySection}
Current developer request:
${params.userPrompt}`;

  const response = await ai.models.generateContent({
    model: params.model || DEFAULT_GEMINI_MODEL,
    contents: fullPrompt
  });

  const latencyMs = Math.max(1, Math.round(performance.now() - start));
  const rawMarkdown = response.text?.trim() || 'No response returned from Gemini.';
  const html = await marked.parse(rawMarkdown);

  return { rawMarkdown, html, latencyMs };
}
