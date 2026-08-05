# Day1: System Information CLI

A strict TypeScript command-line utility built with Node.js to safely query and display host operating system statistics.

## Setup and Execution Guide

Follow these steps in order to download, install, build, and run the project:

### 1. Installation

- **Clone the repository**
```bash
git clone [Repository_URL]
```

- **Navigate to the project directory**
```bash
cd node-typescript-bootcamp
```

- **Install required packages**
```bash
npm install
```

### 2. Development

Run the TypeScript source code instantly in-memory without compiling it first:

- **Check Node.js version**
```bash
npm run dev -- version
```

- **Check Operating System specs**
```bash
npm run dev -- os
```

- **Check System Memory RAM**
```bash
npm run dev -- memory
```

- **Check Current Working Directory**
```bash
npm run dev -- dir
```

- **Check Environment Variables**
```bash
npm run dev -- env PATH
```

- **Check Help Menu**
```bash
npm run dev -- help
```

- **Print output in JSON format (Stretch Goal)**
```bash
npm run dev -- os --json
```

### 3. Build

Compile the TypeScript source files down to clean production JavaScript files:

- **Build the project**
```bash
npm run build
```

- **Run the compiled production main file**
```bash
npm start -- os
```

### 4. Test

- **Run the automated unit tests**
```bash
npm test
```
