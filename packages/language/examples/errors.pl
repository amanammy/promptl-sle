persona Reviewer {
    description: "Reviews text submissions."
}

prompt BadPrompt {
    persona: Reviewer
    temperature: 5

    var name: string = "User"
    var audience: string = "general"

    system: "Hello {{name}}, let's discuss {{topic}}."
}

prompt BadPrompt {
    system: "Duplicate prompt name test."
}
