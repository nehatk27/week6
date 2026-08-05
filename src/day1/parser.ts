import {
  getVersion,
  getCurrentDirectory,
  getEnvironmentalVariable,
  getMemory,
  getOperatingSystem,
} from "./collector";

export function parseCommand(args: string[]): string {
  const isJsonMode = args.includes("--json");
  const cleanArgs = args.filter((arg) => arg !== "--json"); // filter out json command

  if (cleanArgs.length === 0) {
    if (isJsonMode) {
      return JSON.stringify({ error: "Please provide a command!" });
    }
    return "Error: Please provide a command. Use 'help' to see available options";
  }

  const primaryCommand = cleanArgs[0].toLowerCase();
  const optionalCommand = cleanArgs[1];

  if (primaryCommand === "env") {
    if (!optionalCommand) {
      if (isJsonMode)
        return JSON.stringify({ error: "Missing environment variable name." });
      return "Error: Please specify an environment variable name. Example: env PATH";
    }

    const envValue = getEnvironmentalVariable(optionalCommand);
    if (isJsonMode) {
      return JSON.stringify({
        command: "env",
        key: optionalCommand,
        value: envValue,
      });
    }
    return `Environment Variable: ${envValue}`;
  }

  switch (primaryCommand) {
    case "version": {
      const version = getVersion();
      if (isJsonMode)
        return JSON.stringify({ command: "version", data: version });
      return `Node.js Version: ${version}`;
    }

    case "os": {
      const osInfo = getOperatingSystem();
      if (isJsonMode) return JSON.stringify({ command: "os", data: osInfo });
      return `Operating System: ${osInfo}`;
    }

    case "dir": {
      const currentDir = getCurrentDirectory();
      if (isJsonMode)
        return JSON.stringify({ command: "dir", data: currentDir });
      return `Current working Directory: ${currentDir}`;
    }

    case "memory": {
      if (isJsonMode)
        return JSON.stringify({ command: "memory", data: getMemory() });
      return getMemory();
    }

    case "help":
    case "--help":
    case "-h": {
      if (isJsonMode)
        return JSON.stringify({
          commands: ["version", "os", "dir", "memory", "env <KEY>"],
        });
      return getHelpMessage();
    }

    default: {
      if (isJsonMode)
        return JSON.stringify({ error: `Invalid command: ${primaryCommand}` });
      return `Invalid command: ${primaryCommand}. Type help for options.`;
    }
  }
}

function getHelpMessage(): string {
  return `
Usage: npm run dev -- <command> [argument]

Available Commands:
  version   - Prints the current Node.js runtime version
  os        - Prints operating system details
  memory    - Prints free and total system memory
  dir       - Prints the current working directory
  env <KEY> - Prints the value of an environment variable
  help      - Prints this help menu
  `;
}
