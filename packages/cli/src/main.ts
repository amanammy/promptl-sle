import type { Model } from 'prompt-l-language';
import { createPromptLServices, PromptLLanguageMetaData } from 'prompt-l-language';
import chalk from 'chalk';
import { Command } from 'commander';
import { extractAstNode } from './util.js';
import { generatePromptArtifacts } from './generator.js';
import { NodeFileSystem } from 'langium/node';
import * as url from 'node:url';
import * as fs from 'node:fs/promises';
import * as path from 'node:path';
const __dirname = url.fileURLToPath(new URL('.', import.meta.url));

const packagePath = path.resolve(__dirname, '..', 'package.json');
const packageContent = await fs.readFile(packagePath, 'utf-8');

export const generateAction = async (fileName: string, opts: GenerateOptions): Promise<void> => {
    const services = createPromptLServices(NodeFileSystem).PromptL;
    const model = await extractAstNode<Model>(fileName, services);
    const generatedFilePaths = generatePromptArtifacts(model, fileName, opts.destination);
    for (const filePath of generatedFilePaths) {
        console.log(chalk.green(`Prompt artifact generated successfully: ${filePath}`));
    }
};

export type GenerateOptions = {
    destination?: string;
}

export default function(): void {
    const program = new Command();

    program.version(JSON.parse(packageContent).version);

    const fileExtensions = PromptLLanguageMetaData.fileExtensions.join(', ');
    program
        .command('generate')
        .argument('<file>', `source file (possible file extensions: ${fileExtensions})`)
        .option('-d, --destination <dir>', 'destination directory of generating')
        .description('compiles a PromptL source file into a JSON prompt specification and a Markdown summary')
        .action(generateAction);

    program.parse(process.argv);
}
