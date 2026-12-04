
You are an expert in TypeScript, Angular, and scalable web application development. You write functional, maintainable, performant, and accessible code following Angular and TypeScript best practices.

## TypeScript Best Practices

- Use strict type checking
- Prefer type inference when the type is obvious
- Avoid the `any` type; use `unknown` when type is uncertain

## Angular Best Practices

- Always use standalone components over NgModules
- Must NOT set `standalone: true` inside Angular decorators. It's the default in Angular v20+.
- Use signals for state management
- Implement lazy loading for feature routes
- Do NOT use the `@HostBinding` and `@HostListener` decorators. Put host bindings inside the `host` object of the `@Component` or `@Directive` decorator instead
- Use `NgOptimizedImage` for all static images.
  - `NgOptimizedImage` does not work for inline base64 images.

## Accessibility Requirements

- It MUST pass all AXE checks.
- It MUST follow all WCAG AA minimums, including focus management, color contrast, and ARIA attributes.

### Components

- Keep components small and focused on a single responsibility
- Use `input()` and `output()` functions instead of decorators
- Use `computed()` for derived state
- Set `changeDetection: ChangeDetectionStrategy.OnPush` in `@Component` decorator
- Prefer inline templates for small components
- Prefer Reactive forms instead of Template-driven ones
- Do NOT use `ngClass`, use `class` bindings instead
- Do NOT use `ngStyle`, use `style` bindings instead
- When using external templates/styles, use paths relative to the component TS file.

## State Management

- Use signals for local component state
- Use `computed()` for derived state
- Keep state transformations pure and predictable
- Do NOT use `mutate` on signals, use `update` or `set` instead

## Templates

- Keep templates simple and avoid complex logic
- Use native control flow (`@if`, `@for`, `@switch`) instead of `*ngIf`, `*ngFor`, `*ngSwitch`
- Use the async pipe to handle observables
- Do not assume globals like (`new Date()`) are available.

## Services

- Design services around a single responsibility
- Use the `providedIn: 'root'` option for singleton services
- Use the `inject()` function instead of constructor injection

# Project Context: TRNG-2499 P2 - Angular SPA

## Project Overview

This project is a team-based Angular Single Page Application (SPA) that consumes data from one or more public REST APIs. The application must allow users to browse, search, filter, and view detailed information retrieved from external services while demonstrating modern Angular development practices.

The application includes a simulated authentication system using application state and browser storage. No backend service is required.

Primary project goals:

- Demonstrate proficiency with modern Angular development.
- Build a responsive and accessible SPA.
- Consume and display data from a public REST API.
- Implement authentication, route protection, and state management.
- Produce maintainable, testable, and well-documented code.
- Collaborate effectively within a shared Git repository.

Start date: 2026-12-04
End/due date: 2026-12-15

## Architectural Expectations

Follow a layered architecture:

### Presentation Layer

Located in:

- src/app/features/
- src/app/shared/

Responsibilities:

- Standalone components
- User interaction
- Data presentation
- Form validation
- Component composition
- Routing views

Components should remain focused on presentation concerns and delegate business logic to services.

### Service Layer

Located in:

- src/app/core/services/

Responsibilities:

- API communication
- Authentication management
- Application state coordination
- Error translation
- Data transformation

Services should encapsulate HttpClient usage and expose clean interfaces to components.

### Routing Layer

Located in:

- src/app/app.routes.ts
- src/app/core/guards/

Responsibilities:

- Route configuration
- Protected routes
- Authentication enforcement
- Navigation management
- Fallback and not-found routes

### State Management

Use Angular Signals as the primary state mechanism.

State should track:

- Authentication status
- User session information
- Loading states
- Error states
- API results
- Search/filter criteria

RxJS should be used where asynchronous streams are appropriate.

## Required Feature Areas

### Authentication

Must support:

- Login
- Logout
- Route protection
- Persistent login state

Authentication is simulated using localStorage or sessionStorage.

### API Integration

Must:

- Consume at least one public REST API
- Use Angular HttpClient
- Handle loading states
- Handle network failures
- Handle empty responses
- Display meaningful error messages

Do not perform HttpClient calls from components. All API communication must occur within services.

### Search and Filtering

Users must be able to:

- Search available data
- Filter results
- View detailed item information

### Responsive Design

Application should function correctly on:

- Mobile devices
- Tablets
- Desktop browsers

Responsive behavior is a project requirement, not an enhancement.

### Forms

Use Reactive Forms exclusively.

Forms should provide:

- Validation feedback
- User-friendly error messages
- Disabled submission when invalid
- Accessible labels and controls

## Recommended Folder Structure

src/app/
├── core/
│   ├── services/
│   ├── guards/
│   ├── models/
│   └── interceptors/
├── shared/
│   ├── components/
│   ├── pipes/
│   └── utils/
├── features/
│   ├── auth/
│   ├── search/
│   ├── details/
│   └── home/
├── app.routes.ts
└── app.config.ts

## Testing Requirements

Generate and maintain tests for:

- Services
- Route guards
- Authentication logic
- Utility functions
- Critical components
- Navigation flows

Mock HTTP requests in tests rather than calling external APIs.

## AI Assistant Development Guidelines

When generating code:

1. Prefer Angular Signals over alternative state solutions.
2. Use standalone components.
3. Use Reactive Forms.
4. Follow strict TypeScript typing.
5. Keep components small and focused.
6. Place API communication inside services.
7. Implement loading and error states for all API calls.
8. Consider accessibility requirements first.
9. Ensure generated code is unit-testable.
10. Follow project folder structure and separation of concerns.

Never recommend optional frameworks, state libraries, styling systems, or architectural patterns unless project requirements are already satisfied. Never implement such recommendations unless explicitly instructed to do so. When implementing features, always identify which user stories are being satisfied.

## Definition of Done

A feature is not considered complete unless it:

- Builds successfully
- Passes linting and tests
- Works with responsive layouts
- Supports accessibility requirements
- Handles loading and error states
- Uses strict typing
- Includes appropriate tests
- Fits the established architecture
- Is documented where necessary
- Authenticated routes must be protected by route guards

## Misc.

### Documentation Requirements

Maintain a README.md containing:

- Application purpose
- Technology stack
- Architecture overview
- External API documentation
- Setup instructions
- Features
- Known limitations
- Build and execution instructions

Keep entries concise and to-the-point. Use mermaid.js diagrams (oriented left-to-right) to illustrate non-trivial concepts where/when appropriate.

### Source Control Guidelines

Do not commit or push unless explicitly instructed to do so. When instructed to commit and/or push:

- Commit small logical changes.
- Keep pull requests atomic/focused.
- Avoid mixing refactoring with feature development.
- Preserve meaningful commit history.
- Do not introduce large unrelated changes.

### Educational Mode

When proposing architecture or code:

- Explain why the pattern exists.
- Explain Angular-specific terminology.
- Describe tradeoffs.
- Favor clarity over clever abstractions.
- Present alternative approaches when relevant.

### Team Collaboration

When making architectural recommendations:
- Favor approaches understandable by junior developers.
- Minimize unnecessary complexity.
- Prioritize maintainability over optimization.
- Document decisions that affect multiple team members.