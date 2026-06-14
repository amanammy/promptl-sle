import type { AstNode, Properties, ValidationAcceptor, ValidationChecks } from 'langium';
import type { Example, Model, Persona, Prompt, PromptLAstType } from './generated/ast.js';
import type { PromptLServices } from './prompt-l-module.js';

/**
 * Register custom validation checks.
 */
export function registerValidationChecks(services: PromptLServices) {
    const registry = services.validation.ValidationRegistry;
    const validator = services.validation.PromptLValidator;
    const checks: ValidationChecks<PromptLAstType> = {
        Model: validator.checkUniqueNames,
        Persona: validator.checkPersonaDescription,
        Prompt: [
            validator.checkTemperatureRange,
            validator.checkSystemNotBlank,
            validator.checkUniqueVariableNames,
            validator.checkVariableDefaults,
            validator.checkPlaceholders
        ]
    };
    registry.register(checks, validator);
}

const PLACEHOLDER = /\{\{\s*([A-Za-z_]\w*)\s*\}\}/g;

/**
 * Implementation of custom validations.
 */
export class PromptLValidator {

    checkUniqueNames(model: Model, accept: ValidationAcceptor): void {
        reportDuplicates(model.personas, 'persona', accept);
        reportDuplicates(model.prompts, 'prompt', accept);
    }

    checkPersonaDescription(persona: Persona, accept: ValidationAcceptor): void {
        if (persona.description.trim().length === 0) {
            accept('error', 'Persona description must not be empty.', { node: persona, property: 'description' });
        }
    }

    checkTemperatureRange(prompt: Prompt, accept: ValidationAcceptor): void {
        if (prompt.temperature !== undefined && (prompt.temperature < 0 || prompt.temperature > 2)) {
            accept('error', `Temperature must be between 0 and 2, but got ${prompt.temperature}.`, { node: prompt, property: 'temperature' });
        }
    }

    checkSystemNotBlank(prompt: Prompt, accept: ValidationAcceptor): void {
        if (prompt.system.trim().length === 0) {
            accept('error', 'System message must not be empty.', { node: prompt, property: 'system' });
        }
    }

    checkUniqueVariableNames(prompt: Prompt, accept: ValidationAcceptor): void {
        reportDuplicates(prompt.variables, 'variable', accept);
    }

    checkVariableDefaults(prompt: Prompt, accept: ValidationAcceptor): void {
        for (const variable of prompt.variables) {
            if (variable.default === undefined) {
                continue;
            }
            if (variable.type === 'number' && !/^-?\d+(\.\d+)?$/.test(variable.default)) {
                accept('error', `Default value for '${variable.name}' must be a number, but got '${variable.default}'.`, { node: variable, property: 'default' });
            }
            if (variable.type === 'boolean' && variable.default !== 'true' && variable.default !== 'false') {
                accept('error', `Default value for '${variable.name}' must be 'true' or 'false', but got '${variable.default}'.`, { node: variable, property: 'default' });
            }
        }
    }

    checkPlaceholders(prompt: Prompt, accept: ValidationAcceptor): void {
        const declared = new Set(prompt.variables.map(v => v.name));
        const used = new Set<string>();

        const scanText = (text: string | undefined, node: Prompt | Example, property: string) => {
            if (!text) {
                return;
            }
            for (const match of text.matchAll(PLACEHOLDER)) {
                const name = match[1];
                used.add(name);
                if (!declared.has(name)) {
                    accept('error', `Undefined variable '{{${name}}}' referenced in '${property}'.`, { node, property });
                }
            }
        };

        scanText(prompt.system, prompt, 'system');
        scanText(prompt.user, prompt, 'user');
        for (const example of prompt.examples) {
            scanText(example.input, example, 'input');
            scanText(example.output, example, 'output');
        }

        for (const variable of prompt.variables) {
            if (!used.has(variable.name)) {
                accept('warning', `Variable '${variable.name}' is declared but never used in this prompt.`, { node: variable, property: 'name' });
            }
        }
    }

}

function reportDuplicates<T extends AstNode & { name: string }>(elements: T[], kind: string, accept: ValidationAcceptor): void {
    const seen = new Set<string>();
    for (const element of elements) {
        if (seen.has(element.name)) {
            accept('error', `Duplicate ${kind} name '${element.name}'.`, { node: element, property: 'name' as Properties<T> });
        } else {
            seen.add(element.name);
        }
    }
}
