# AGENTS.md

## Build, Lint, and Test Commands

- **Development Server**:  
  To start the development server (Next.js):  
  ```bash  
  bun dev  
  ```  

- **Production Build**:  
  To create a production build:  
  ```bash  
  bun run build  
  ```  

- **Serve Production Build**:  
  To serve the production build:  
  ```bash  
  bun run start  
  ```  

- **Linting**:  
  To run the linter (Biome check):  
  ```bash  
  bun run lint  
  ```  

- **Formatting**:  
  To format the code:  
  ```bash  
  bun run format  
  ```  

- **Testing**:  
  (No test suite currently configured, but consider adding)

## Build Command Enhancements
- If you want to run a single test, consider setting up a test suite (e.g., Jest, Mocha).

---

## Code Style Guidelines

### Imports
- **Order**:
  - External libraries first, then internal modules.
  - Sort imports alphabetically.
- **Paths**:  
  - Use path alias `@/*` for `src/*` imports.
- **Type Imports**:  
  Use `import type { ... }` for types only imports.

### Formatting
- Use 2 spaces for indentation.
- No trailing commas.
- Use single quotes for strings unless they contain single quotes.
- Semicolons are encouraged but can be optional based on style preference.

### Naming Conventions
- **Components**: PascalCase (`TextBlock`, `EditorManager`).
- **Files**: kebab-case (`mock-data.ts`, `field-utils.ts`), PascalCase for components (`Sidebar.tsx`).
- **Hooks**: camelCase prefixed with `use` (`useEditor`, `useTheme`).
- **Types**: PascalCase (`EditorBlock`, `InlineNode`).

### Error Handling
- Use try-catch blocks where appropriate for parsing and async operations.
- Don't ignore errors but deal with them gracefully.
- Context hooks should throw errors when used outside their provider.

### Type Patterns
- Prefer using TypeScript's union and intersection types for clarity.
- Use discriminated unions where necessary for clear type definition.
- Ensure explicit return types on public functions.

### CSS and Styling
- Use Tailwind CSS v4 for styles, configured in `globals.css`.
- Prefer utility classes over custom styles for consistency.
- Use `cn()` utility for conditional class names.

### Component Patterns
- Client components should start with the directive: `"use client"`.
- Props should be defined as interfaces or types and passed as `props` to functional components.

### Animation Patterns
- Use GSAP for complex animations, Framer Motion for clean interactions.

---

## Cursor Rules
- **Not Found**: No `.cursor/rules/` or `.cursorrules` detected.

## Copilot Rules
- **Not Found**: No `.github/copilot-instructions.md` file detected.