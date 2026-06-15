# PromptL

A small DSL for structuring and validating LLM prompts, built with Langium as part of the Software Language Engineering course (Assignment 2).

## What is this?

Prompts for LLMs are usually just raw text — no structure, no reuse, no validation. PromptL gives prompts a proper structure so they can be reused, validated, and automatically compiled into API-ready format.

## What can you define in a .pl file?

- **persona** — who the LLM should act like
- **prompt** — the actual task, with system message, typed variables, and few-shot examples
- **variables** — typed placeholders (string/number/boolean) that make prompts reusable across different inputs

## How to run

Install dependencies:

    npm install

Generate output from a .pl file:

    node packages/cli/bin/cli.js generate packages/language/examples/demo.pl

This produces two files in generated/:
- demo.json — compiled prompt ready for LLM API consumption
- demo.md — human-readable documentation

## Example

Input (demo.pl):

    persona Assistant {
        description: "A helpful, concise coding assistant."
        tone: "friendly and professional"
    }

    prompt CodeReviewPrompt {
        persona: Assistant
        model: "gpt-4o"
        temperature: 0.3
        var language: string = "TypeScript"
        var maxIssues: number = "5"
        system: "You are reviewing {{language}} code. Report at most {{maxIssues}} issues."
        user: "Please review the following snippet."
    }

Output (demo.json) — persona merged into system message, variables preserved for runtime substitution, ready for OpenAI API.

## Validation

Run against the error example to see validation in action:

    node packages/cli/bin/cli.js generate packages/language/examples/errors.pl

Catches: duplicate names, temperature out of range [0,2], undefined {{placeholders}}, unused variables.

## Challenges

- Langium's cross-reference system ([Persona:ID]) automatically links persona references — you get name resolution for free
- Keyword reservation was a real issue — tone became a reserved keyword after using it in the grammar, so it could not be used as a variable name elsewhere
- Keeping number/boolean defaults as strings in the grammar simplified things but pushed type checking into the validator

## Tech stack

- Langium 4.2.0
- TypeScript
- Node.js
