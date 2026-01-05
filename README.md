# Taylor-Viz

<div align="center">

<img src="/logo.png" alt="Taylor Series Visualization" width="300" height="300">

**An interactive web application for visualizing Taylor series approximations of mathematical functions.**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.2-blue.svg)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18.2-61dafb.svg)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-5.1-646cff.svg)](https://vitejs.dev/)

[English](README.md) | [中文](README_CN.md)

</div>

---

## ✨ Features

- **Interactive Visualization** - Visualize how Taylor series approximations converge to the original function
- **Real-time Adjustments** - Modify expansion point and approximation order dynamically
- **Multiple Functions** - Support for sin, cos, tan, exp, ln, and custom expressions
- **Error Analysis** - Visualize the approximation error between the function and its Taylor polynomial
- **Animation Support** - Animate the approximation process to understand convergence
- **Mathematical Formulas** - Beautiful LaTeX-rendered mathematical expressions using KaTeX
- **Responsive Design** - Works on various screen sizes with a modern dark theme

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (version 18 or higher)
- [npm](https://www.npmjs.com/) or [pnpm](https://pnpm.io/)

### Installation

```bash
# Clone the repository
git clone https://github.com/echotime05/taylor-viz.git
cd taylor-viz

# Install dependencies
npm install
# or
pnpm install
```

### Development

```bash
# Start development server
npm run dev

# Run tests
npm run test

# Run tests with coverage
npm run test:coverage

# Lint code
npm run lint
```

### Build

```bash
# Build for production
npm run build

# Preview production build
npm run preview
```

---

## 📁 Project Structure

```
taylor-viz/
├── src/
│   ├── components/          # React components
│   │   ├── App.tsx          # Main application component
│   │   ├── InteractiveGraph.tsx    # D3.js graph visualization
│   │   ├── SettingsPanel.tsx       # Control panel for parameters
│   │   ├── FunctionSelector.tsx    # Function selection component
│   │   ├── ExpressionInput.tsx     # Custom expression input
│   │   └── ui/              # Reusable UI components
│   ├── hooks/               # Custom React hooks
│   │   ├── useResize.ts     # Window resize observer
│   │   └── useInterval.ts   # Interval timer
│   ├── utils/               # Utility functions
│   │   ├── taylorMathjs.ts  # Taylor series calculator using mathjs
│   │   ├── functions.ts     # Built-in function registry
│   │   ├── parser.ts        # Expression parser
│   │   ├── types.ts         # TypeScript type definitions
│   │   └── constants.ts     # Application constants
│   ├── lib/                 # Library utilities
│   │   └── utils.ts         # CSS class utilities
│   ├── assets/              # Static assets
│   └── styles/              # Global styles
├── public/                  # Public static assets
├── tests/                   # Test configurations
├── package.json
├── tsconfig.json
├── vite.config.ts
└── tailwind.config.js
```

---

## 🛠️ Tech Stack

| Category | Technology |
|----------|------------|
| Framework | React 18.2 |
| Language | TypeScript 5.2 |
| Build Tool | Vite 5.1 |
| Styling | Tailwind CSS 3.4 |
| Visualization | D3.js 7.9 |
| Math Computing | mathjs 15.1 |
| Math Rendering | KaTeX + react-katex |
| Animation | Framer Motion 12 |
| Testing | Vitest + Testing Library |
| Linting | ESLint |

---

## 📊 Test Coverage

```
 % Coverage report from v8
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
-------------------|---------|----------|---------|---------|-------------------
All files          |   72.12 |    82.78 |   33.85 |   76.32 |
 components        |     100 |    66.66 |     100 |     100 |
 lib/utils.ts      |     100 |      100 |     100 |     100 |
 utils/math.ts     |     100 |      100 |     100 |     100 |
 utils/taylorMathjs|   89.81 |    74.64 |    90.9 |   90.81 |
-------------------|---------|----------|---------|---------|-------------------
```

---

## 🤝 Contributing

Contributions are welcome! Please read our [Contributing Guide](CONTRIBUTING.md) for details on our code of conduct and the process for submitting pull requests.

---

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- [Taylor Series](https://en.wikipedia.org/wiki/Taylor_series) - Mathematical foundation
- [D3.js](https://d3js.org/) - Powerful data visualization library
- [KaTeX](https://katex.org/) - Fast math typesetting
- [Tailwind CSS](https://tailwindcss.com/) - Utility-first CSS framework
- [Vite](https://vitejs.dev/) - Next generation frontend tooling

---

<div align="center">

**Made with ❤️ for mathematics and visualization**

</div>
