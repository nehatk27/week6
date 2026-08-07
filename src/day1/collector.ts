import os from "os";
export function getVersion(): string {
  return process.version;
}

export function getCurrentDirectory(): string {
  return process.cwd();
}

export function getOperatingSystem(): string {
  return `${os.type()} ${os.release()} ${os.arch()}`;
}

// re-usable function extracted:
function bytesToGB(bytes: number): string {
  return (bytes / 1024 / 1024 / 1024).toFixed(2);
}

export function getMemory(): string {
  const freeMemGB = bytesToGB(os.freemem());
  const totalMemGB = bytesToGB(os.totalmem());
  return `Free memory: ${freeMemGB} GB / Total Memory: ${totalMemGB} GB`;
}

export function getEnvironmentalVariable(key: string): string {
  const value = process.env[key];

  if (!value || value === undefined) {
    return `Variable ${key} not found`;
  }
  return `${key} = ${value}`;
}
