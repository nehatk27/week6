import { parseCommand } from "./parser";

describe("System Information CLI - Parser Tests", () => {
  test("should return version information when 'version' command is passed", () => {
    const mockArgs = ["version"];
    const result = parseCommand(mockArgs);
    expect(result).toContain("Node.js Version");
  });

  test("should return operating system details when 'os' is passed", () => {
    const mockArgs = ["os"];
    const result = parseCommand(mockArgs);
    expect(result).toContain("Operating System");
  });

  test("should return directory details when 'dir' is passed", () => {
    const mockArgs = ["dir"];
    const result = parseCommand(mockArgs);
    expect(result).toContain("Current working Directory");
  });

  test("should return an error message when no arguments is passed", () => {
    const result = parseCommand([]);
    expect(result).toContain(
      "Error: Please provide a command. Use 'help' to see available options",
    );
  });

  test('should return an error when "env" is passed without a key name', () => {
    const mockArgs = ["env"];
    const result = parseCommand(mockArgs);
    expect(result).toContain(
      "Error: Please specify an environment variable name. Example: env PATH",
    );
  });
});
