---
name: ui-ux-pro-max
description: "Comprehensive UI/UX development skill covering React component development, Tailwind CSS styling, design systems, accessibility (a11y), and UI/UX best practices. Use when: building React components, styling with Tailwind, creating design tokens, implementing accessible interfaces, or following design patterns and best practices."
---

# UI/UX Pro Max Skill

A comprehensive guide for professional UI/UX development in the smart-banking-system project.

## React Component Development

### Component Structure Best Practices

**Functional Components with Hooks**
```tsx
// Good: Clear component structure
interface ComponentProps {
  title: string;
  onAction: () => void;
  isLoading?: boolean;
}

export const MyComponent: React.FC<ComponentProps> = ({
  title,
  onAction,
  isLoading = false,
}) => {
  const [state, setState] = useState(false);

  return (
    <div className="component-wrapper">
      <h2>{title}</h2>
    </div>
  );
};
```

### Component Organization
- Keep components focused and single-responsibility
- Extract reusable logic into custom hooks
- Use composition over inheritance
- Implement proper TypeScript interfaces for props
- Document complex components with JSDoc comments

### State Management
- Use `useState` for local component state
- Use Context API for shared state across component trees
- Consider custom hooks for complex state logic
- Keep state as close as possible to where it's used

## Tailwind CSS Mastery

### Configuration & Customization
- Leverage `tailwind.config.js` for design tokens
- Define custom colors, spacing, and typography scales
- Use CSS variables for theme switching
- Extend utilities for project-specific needs

### Responsive Design
```tsx
// Mobile-first approach
<div className="text-sm md:text-base lg:text-lg">
  Responsive text that scales with screen size
</div>
```

**Breakpoints**
- `sm`: 640px
- `md`: 768px
- `lg`: 1024px
- `xl`: 1280px
- `2xl`: 1536px

### Common Patterns
- Use `flex` and `grid` for layouts
- Leverage `gap` utilities for spacing
- Use `absolute`, `relative`, `fixed` positioning judiciously
- Apply `shadow` utilities for depth
- Use `opacity` and `scale` for interactive states

### Hover & Interactive States
```tsx
<button className="bg-blue-500 hover:bg-blue-600 active:bg-blue-700 
                   disabled:opacity-50 disabled:cursor-not-allowed
                   transition-colors duration-200">
  Click me
</button>
```

## Design System & Tokens

### Color Palette Strategy
- **Primary**: Main brand color (used for CTA buttons, links)
- **Secondary**: Supporting color for accents
- **Neutral**: Grays for backgrounds, borders, text
- **Status**: Success (green), warning (yellow), error (red), info (blue)
- **Semantic**: Map colors to meanings (danger, success, etc.)

### Typography Scale
Define consistent font sizes, line heights, and weights:
- **Heading 1**: 32px, bold
- **Heading 2**: 24px, bold
- **Heading 3**: 20px, semibold
- **Body**: 16px, regular
- **Small**: 14px, regular
- **Tiny**: 12px, regular

### Spacing System
Use an 8px-based scale (8, 16, 24, 32, 40, 48, 56, 64):
```tsx
// Tailwind mapping: space-1 = 8px, space-2 = 16px, etc.
<div className="p-4 m-3 gap-2">Content</div>
```

## Accessibility (a11y) Requirements

### WCAG 2.1 Compliance

**Color Contrast**
- Normal text: 4.5:1 contrast ratio
- Large text: 3:1 contrast ratio
- Do not rely on color alone to convey information

**Keyboard Navigation**
- All interactive elements must be keyboard accessible
- Use logical tab order (left-to-right, top-to-bottom)
- Implement visible focus indicators
- Support Enter/Space for buttons, arrow keys for navigation

**Semantic HTML**
```tsx
// Good: Semantic HTML
<button onClick={handleClick}>Submit</button>
<nav aria-label="main navigation">{/* ... */}</nav>
<article>{/* main content */}</article>
<aside>{/* supplementary content */}</aside>

// Avoid: Non-semantic markup
<div onClick={handleClick} role="button">Submit</div>
```

**ARIA Attributes**
- Use `aria-label` for icon-only buttons
- Use `aria-describedby` for error messages
- Use `aria-live="polite"` for status updates
- Use `aria-hidden="true"` for decorative elements
- Implement `aria-expanded`, `aria-selected` for interactive components

```tsx
<button aria-label="Close menu" aria-expanded={isOpen}>
  ✕
</button>
<input aria-describedby="error-msg" />
<div id="error-msg" role="alert">Invalid email</div>
```

**Screen Reader Testing**
- Test with NVDA (Windows) or JAWS
- Ensure all interactive elements are announced
- Verify form labels are properly associated
- Test navigation and skip links

**Focus Management**
```tsx
const dialogRef = useRef<HTMLDivElement>(null);

useEffect(() => {
  dialogRef.current?.focus();
}, []);

return <div ref={dialogRef} tabIndex={-1} role="dialog">{/* */}</div>;
```

## UI/UX Best Practices

### User-Centric Design

**Visual Hierarchy**
- Use size to establish importance
- Use color to draw attention (sparingly)
- Use white space to reduce cognitive load
- Group related content together

**Feedback & Validation**
- Provide immediate feedback for user actions
- Show loading states for async operations
- Display clear error messages with solutions
- Use confirmation dialogs for destructive actions

```tsx
<input 
  type="email"
  className={`border ${isValid ? 'border-green-500' : 'border-red-500'}`}
/>
{!isValid && <span className="text-red-500 text-sm">Invalid email</span>}
```

**Consistency**
- Maintain consistent spacing, colors, and typography
- Use the same patterns for similar interactions
- Follow established design conventions
- Document patterns in your design system

### Performance Optimization

**Code Splitting**
- Lazy load components using React.lazy()
- Use dynamic imports for large modules
- Monitor bundle size with build tools

```tsx
const Dashboard = lazy(() => import('./pages/Dashboard'));

<Suspense fallback={<Spinner />}>
  <Dashboard />
</Suspense>
```

**Image Optimization**
- Use next-gen formats (WebP with fallbacks)
- Implement lazy loading for off-screen images
- Optimize image dimensions for devices
- Use responsive images with srcset

**Animation & Transitions**
- Use CSS transitions for smooth interactions
- Reduce motion for users with `prefers-reduced-motion`
- Avoid excessive animations that distract

```tsx
<style>{`
  @media (prefers-reduced-motion: reduce) {
    * { animation: none !important; transition: none !important; }
  }
`}</style>
```

### Responsive & Adaptive Design

**Mobile-First Approach**
- Start with mobile styles
- Enhance for larger screens
- Test on real devices, not just browsers
- Consider touch targets (min 44x44px)

**Orientation & Device Awareness**
- Handle orientation changes gracefully
- Test on tablets and different aspect ratios
- Implement proper viewport meta tags

### Dark Mode Support

```tsx
// Use Tailwind's dark mode
<div className="bg-white dark:bg-slate-900 text-black dark:text-white">
  Content adapts to theme
</div>
```

Configure in `tailwind.config.js`:
```js
module.exports = {
  darkMode: 'class', // or 'media'
  // ...
}
```

## Banking-Specific UI/UX Guidelines

### Trust & Security
- Display security indicators (SSL badges, verified marks)
- Show clear data privacy statements
- Use professional, trustworthy design
- Minimize visual clutter that suggests unreliability

### Transaction Clarity
- Display amounts clearly with proper formatting
- Use consistent currency symbols and decimal places
- Show transaction status (pending, completed, failed)
- Provide clear confirmation screens

### Account Information
- Display balance prominently but securely
- Use clear labeling for account types
- Show transaction history with searchable filters
- Implement proper data masking for sensitive info

### Forms & Input
- Minimize required fields
- Provide helpful placeholder text
- Show real-time validation feedback
- Use appropriate input types (email, password, tel, etc.)
- Implement proper error recovery

```tsx
<form className="space-y-4">
  <div>
    <label htmlFor="amount" className="block text-sm font-medium">
      Amount
    </label>
    <input
      id="amount"
      type="number"
      inputMode="decimal"
      placeholder="0.00"
      aria-describedby="amount-hint"
      className="w-full px-3 py-2 border border-gray-300 rounded-md"
    />
    <p id="amount-hint" className="mt-1 text-sm text-gray-500">
      Enter amount in USD
    </p>
  </div>
</form>
```

## Component Testing Checklist

- [ ] Renders correctly on mobile, tablet, desktop
- [ ] All interactive elements are keyboard accessible
- [ ] Screen reader announces content properly
- [ ] Focus management works as expected
- [ ] Color contrast meets WCAG AA standard
- [ ] Loading and error states display correctly
- [ ] Works without JavaScript (progressive enhancement)
- [ ] Performance metrics acceptable (LCP, FID, CLS)
- [ ] No console warnings or errors

## Resources & References

- [React Documentation](https://react.dev)
- [Tailwind CSS Docs](https://tailwindcss.com)
- [Web Content Accessibility Guidelines (WCAG)](https://www.w3.org/WAI/WCAG21/quickref/)
- [MDN Web Docs](https://developer.mozilla.org)
- [ARIA Authoring Practices Guide](https://www.w3.org/WAI/ARIA/apg/)
