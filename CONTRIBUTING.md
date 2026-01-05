# Contributing to Taylor-Viz

Thank you for your interest in contributing to Taylor-Viz! This document provides guidelines and instructions for contributing.

---

## 📋 Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Process](#development-process)
- [Submitting Changes](#submitting-changes)
- [Style Guidelines](#style-guidelines)
- [Testing](#testing)
- [Documentation](#documentation)

---

## 🤝 Code of Conduct

This project follows the [Contributor Covenant Code of Conduct](https://www.contributor-covenant.org/version/2/1/code_of_conduct.html). By participating, you are expected to uphold this code. Please report unacceptable behavior to [487333134@qq.com](mailto:487333134@qq.com).

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- npm or pnpm
- Git

### Setting Up Development Environment

1. **Fork the repository**

   Click the "Fork" button at the top right of the repository page.

2. **Clone your fork**

   ```bash
   git clone https://github.com/YOUR_USERNAME/taylor-viz.git
   cd taylor-viz
   ```

3. **Add upstream remote**

   ```bash
   git remote add upstream https://github.com/ORIGINAL_OWNER/taylor-viz.git
   ```

4. **Install dependencies**

   ```bash
   npm install
   # or
   pnpm install
   ```

5. **Create a feature branch**

   ```bash
   git checkout -b feature/your-feature-name
   ```

---

## 🔧 Development Process

### 1. Keep Your Fork Updated

```bash
git fetch upstream
git merge upstream/main
```

### 2. Make Changes

Make your changes to the codebase. Ensure you:
- Follow the coding style guidelines
- Write or update tests as needed
- Update documentation if required

### 3. Run Tests

```bash
# Run all tests
npm run test

# Run tests once
npm run test:run

# Run with coverage
npm run test:coverage
```

### 4. Run Linter

```bash
npm run lint
```

### 5. Build the Project

```bash
npm run build
```

---

## 📤 Submitting Changes

### Pull Request Process

1. **Push your changes**

   ```bash
   git push origin feature/your-feature-name
   ```

2. **Create a Pull Request**

   Go to the original repository and click "New Pull Request".

3. **Describe Your Changes**

   Include:
   - A clear title
   - Detailed description of changes
   - Screenshots (if UI changes)
   - Links to related issues

4. **Review Process**

   - Maintainers will review your PR
   - Address any requested changes
   - Once approved, your PR will be merged

### Commit Message Guidelines

Follow the [Conventional Commits](https://www.conventionalcommits.org/) format:

```
<type>[optional scope]: <description>

[optional body]

[optional footer(s)]
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation only changes
- `style`: Changes that do not affect the meaning of the code (white-space, formatting, etc)
- `refactor`: Code change that neither fixes a bug nor adds a feature
- `perf`: Performance improvement
- `test`: Adding or modifying tests
- `chore`: Changes to the build process or auxiliary tools

**Examples:**
```
feat(graph): add zoom functionality to interactive graph
fix(math): correct factorial calculation for large numbers
docs(readme): update installation instructions
```

---

## 📝 Style Guidelines

### TypeScript

- Enable strict mode in TypeScript
- Use explicit types over `any`
- Use interfaces for object shapes
- Prefer functional components with hooks

### React Components

```typescript
// ✅ Good
interface ButtonProps {
  children: React.ReactNode;
  onClick: () => void;
}

// ❌ Avoid
interface Props {
  children: any;
  onClick: Function;
}
```

### CSS / Tailwind

- Use Tailwind utility classes
- Follow the color scheme defined in `tailwind.config.js`
- Use `cn()` utility for conditional classes

### File Naming

- Components: `PascalCase.tsx`
- Utils/hooks: `camelCase.ts`
- Tests: `*.test.ts` or `*.test.tsx`

---

## 🧪 Testing

### Writing Tests

- Place test files next to the files they test
- Use descriptive test names
- Follow the Arrange-Act-Assert pattern

```typescript
// ✅ Good
it('should calculate Taylor series coefficients correctly', () => {
  const result = calculateCoefficients(sinFunc, 0, 3);
  expect(result).toEqual([0, 1, 0, -1/6]);
});

// ❌ Avoid
it('works', () => {
  expect(calc()).toBeDefined();
});
```

### Test Coverage

Aim for:
- **Utility functions**: 100% coverage
- **Core logic**: 80%+ coverage
- **Components**: 70%+ coverage (logic), UI tested manually

---

## 📚 Documentation

### Code Documentation

- Add JSDoc comments for complex functions
- Document component props with TypeScript interfaces
- Update README for new features

### Updating README

If your changes affect:
- Installation process → Update "Getting Started"
- New features → Update "Features"
- Tech stack changes → Update "Tech Stack"

---

## 🐛 Reporting Issues

### Before Reporting

1. Check if the issue already exists
- Search the issues page

2. Update to the latest version
- The issue may be already fixed

3. Create a minimal reproduction
- Include steps to reproduce the bug

### Issue Template

```markdown
## Description
[Clear description of the issue]

## Steps to Reproduce
1. [Step 1]
2. [Step 2]
3. [...]

## Expected Behavior
[What should happen]

## Actual Behavior
[What actually happens]

## Environment
- OS: [e.g., macOS 14]
- Browser: [e.g., Chrome 120]
- Node version: [e.g., v18.17.0]

## Additional Context
[Any other context, screenshots, etc.]
```

---

## 💬 Questions?

- Check the [FAQ](FAQ.md)
- Open a [Discussion](https://github.com/yourusername/taylor-viz/discussions)
- Contact maintainers

---

<div align="center">

**Thank you for contributing! 🎉**

</div>
