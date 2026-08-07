import { parseCommand } from "./parser";
const userArguments = process.argv.slice(2);

const output = parseCommand(userArguments);

console.log(output);
