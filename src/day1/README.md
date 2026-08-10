# Day 1: System Information CLI

A simple command-line tool to check your system information using Node.js and TypeScript.

## 1. Install

Run this command in your terminal to install the project dependencies:

```bash
npm install
```

## 2. Development

Use these commands to run and test the application during development:

```bash
# Show the help menu
npm run dev src/day1/index.ts help

# Check the Node.js version
npm run dev src/day1/index.ts version

# Check the Operating System
npm run dev src/day1/index.ts os

# Check the Memory usage
npm run dev src/day1/index.ts memory

# Check the Current Directory
npm run dev src/day1/index.ts dir

# Check an Environment Variable (example: PATH)
npm run dev src/day1/index.ts env PATH
```

### JSON Mode (Stretch Task)

Add `--json` to the end of any command to get JSON output:

```bash
npm run dev src/day1/index.ts memory --json
```

## 3. Build

To compile the TypeScript code into production JavaScript code, run:

```bash
npm run build
```

To run the built production code, use:

```bash
npm start dist/day1/index.js version
```

## 4. Test

To run the Jest tests and check your code for errors, use:

```bash
npm test
```
