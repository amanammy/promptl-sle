import { beforeAll, describe, expect, test } from "vitest";
import { EmptyFileSystem, type LangiumDocument } from "langium";
import { expandToString as s } from "langium/generate";
import { parseHelper } from "langium/test";
import type { Model } from "prompt-l-language";
import { createPromptLServices, isModel } from "prompt-l-language";

let services: ReturnType<typeof createPromptLServices>;
let parse:    ReturnType<typeof parseHelper<Model>>;
let document: LangiumDocument<Model> | undefined;

beforeAll(async () => {
    services = createPromptLServices(EmptyFileSystem);
    parse = parseHelper<Model>(services.PromptL);

    // activate the following if your linking test requires elements from a built-in library, for example
    // await services.shared.workspace.WorkspaceManager.initializeWorkspace([]);
});

describe('Parsing tests', () => {

    test('parse simple Model', async () => {
        document = await parse(`
            persona Assistant {
                description: "A helpful assistant."
            }

            prompt Greet {
                persona: Assistant
                var name: string = "World"
                system: "Say hello to {{name}}."
            }
        `);

        expect(
            // here we use a (tagged) template expression to create a human readable representation
            //  of the AST part we are interested in and that is to be compared to our expectation;
            // prior to the tagged template expression we check for validity of the parsed document object
            //  by means of the reusable function 'checkDocumentValid()' to sort out (critical) typos first;
            checkDocumentValid(document) || s`
                Personas:
                  ${document.parseResult.value?.personas?.map(p => p.name)?.join('\n  ')}
                Prompts:
                  ${document.parseResult.value?.prompts?.map(p => p.name)?.join('\n  ')}
            `
        ).toBe(s`
            Personas:
              Assistant
            Prompts:
              Greet
        `);
    });
});

function checkDocumentValid(document: LangiumDocument): string | undefined {
    return document.parseResult.parserErrors.length && s`
        Parser errors:
          ${document.parseResult.parserErrors.map(e => e.message).join('\n  ')}
    `
        || document.parseResult.value === undefined && `ParseResult is 'undefined'.`
        || !isModel(document.parseResult.value) && `Root AST object is a ${document.parseResult.value.$type}, expected a 'Model'.`
        || undefined;
}
