import type { Example, Model, Prompt, Variable } from 'prompt-l-language';
import { expandToNode, joinToNode, toString } from 'langium/generate';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { extractDestinationAndName } from './util.js';

const DEFAULT_MODEL = 'gpt-4o-mini';
const DEFAULT_TEMPERATURE = 0.7;

export function generatePromptArtifacts(model: Model, filePath: string, destination: string | undefined): string[] {
    const data = extractDestinationAndName(filePath, destination);
    if (!fs.existsSync(data.destination)) {
        fs.mkdirSync(data.destination, { recursive: true });
    }

    const jsonPath = path.join(data.destination, `${data.name}.json`);
    const mdPath = path.join(data.destination, `${data.name}.md`);

    fs.writeFileSync(jsonPath, JSON.stringify({ prompts: model.prompts.map(compilePrompt) }, null, 2));
    fs.writeFileSync(mdPath, toString(generateMarkdown(model)));

    return [jsonPath, mdPath];
}

interface CompiledMessage {
    role: 'system' | 'user';
    content: string;
}

interface CompiledPrompt {
    name: string;
    model: string;
    temperature: number;
    persona: { name: string; description: string; tone?: string } | null;
    variables: Array<{ name: string; type: string; default?: string }>;
    messages: CompiledMessage[];
    examples: Array<{ input: string; output: string }>;
}

function compilePrompt(prompt: Prompt): CompiledPrompt {
    const persona = prompt.persona?.ref;
    const systemParts: string[] = [];
    if (persona) {
        systemParts.push(persona.description);
        if (persona.tone) {
            systemParts.push(`Tone: ${persona.tone}`);
        }
    }
    systemParts.push(prompt.system);

    const messages: CompiledMessage[] = [
        { role: 'system', content: systemParts.join('\n\n') }
    ];
    if (prompt.user) {
        messages.push({ role: 'user', content: prompt.user });
    }

    return {
        name: prompt.name,
        model: prompt.model ?? DEFAULT_MODEL,
        temperature: prompt.temperature ?? DEFAULT_TEMPERATURE,
        persona: persona ? { name: persona.name, description: persona.description, tone: persona.tone } : null,
        variables: prompt.variables.map(v => ({ name: v.name, type: v.type, default: v.default })),
        messages,
        examples: prompt.examples.map(e => ({ input: e.input, output: e.output }))
    };
}

function generateMarkdown(model: Model) {
    return expandToNode`
        # Generated Prompts

        ${joinToNode(model.prompts, generatePromptSection, { appendNewLineIfNotEmpty: true })}
    `;
}

function generatePromptSection(prompt: Prompt) {
    const persona = prompt.persona?.ref;
    return expandToNode`
        ## ${prompt.name}

        - **Model**: ${prompt.model ?? DEFAULT_MODEL}
        - **Temperature**: ${prompt.temperature ?? DEFAULT_TEMPERATURE}
        ${persona ? `- **Persona**: ${persona.name} (${persona.description})` : ''}
        ${prompt.variables.length > 0 ? expandToNode`
            ### Variables
            ${joinToNode(prompt.variables, generateVariableLine, { appendNewLineIfNotEmpty: true })}
        ` : ''}

        ### System
        ${prompt.system}
        ${prompt.user ? expandToNode`
            ### User
            ${prompt.user}
        ` : ''}
        ${joinToNode(prompt.examples, generateExampleSection, { appendNewLineIfNotEmpty: true })}
    `;
}

function generateVariableLine(variable: Variable) {
    const def = variable.default !== undefined ? ` (default: \`${variable.default}\`)` : '';
    return `- \`${variable.name}\`: ${variable.type}${def}`;
}

function generateExampleSection(example: Example, index: number) {
    return expandToNode`
        ### Example ${index + 1}
        - **Input**: ${example.input}
        - **Output**: ${example.output}
    `;
}
