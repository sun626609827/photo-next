---
description: Scaffold a new React component following PhotoNext project conventions. Use when the user asks to create a new component, UI element, or widget.
arguments: [component-name]
---

## Component Scaffold

Create a new component `$0` following project conventions.

### Steps

1. Create `src/components/$0.tsx` with this template:

```typescript
"use client"; // only if it uses hooks/state/effects

interface $0Props {
  // define props here
}

export default function $0({}: $0Props) {
  return (
    <div>
      {/* component content */}
    </div>
  );
}
```

2. Rules to follow:
- File name = component name (PascalCase)
- Every prop must be typed in the Props interface
- Use TailwindCSS classes, theme colors: pink-600 primary, rose-50/30 background
- Use framer-motion for animations (import from "framer-motion")
- Add `"use client"` only when using hooks, state, effects, or browser APIs
- Export as default

3. After creating the file, report the file path and a one-line summary.
