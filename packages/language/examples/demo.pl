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
    var strict: boolean = "true"

    system: "You are reviewing {{language}} code. Report at most {{maxIssues}} issues. Strict mode: {{strict}}."
    user: "Please review the following snippet."

    example {
        input: "function add(a,b) { return a+b }"
        output: "Consider adding type annotations for 'a' and 'b'."
    }
}
