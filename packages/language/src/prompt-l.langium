grammar PromptL

entry Model:
    (personas+=Persona | prompts+=Prompt)*;

Persona:
    'persona' name=ID '{'
        'description' ':' description=STRING
        ('tone' ':' tone=STRING)?
    '}';

Prompt:
    'prompt' name=ID '{'
        ('persona' ':' persona=[Persona:ID])?
        ('model' ':' model=STRING)?
        ('temperature' ':' temperature=NUMBER)?
        variables+=Variable*
        'system' ':' system=STRING
        ('user' ':' user=STRING)?
        examples+=Example*
    '}';

Variable:
    'var' name=ID ':' type=VarType ('=' default=STRING)?;

VarType returns string:
    'string' | 'number' | 'boolean';

Example:
    'example' '{'
        'input' ':' input=STRING
        'output' ':' output=STRING
    '}';

hidden terminal WS: /\s+/;
terminal ID: /[_a-zA-Z][\w_]*/;
terminal STRING: /"(\\.|[^"\\])*"|'(\\.|[^'\\])*'/;
terminal NUMBER returns number: /-?[0-9]+(\.[0-9]+)?/;

hidden terminal ML_COMMENT: /\/\*[\s\S]*?\*\//;
hidden terminal SL_COMMENT: /\/\/[^\n\r]*/;
