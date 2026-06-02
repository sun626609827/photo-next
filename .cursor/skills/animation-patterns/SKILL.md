---
description: Apply framer-motion animation patterns to React components. Use when the user asks for animations, transitions, hover effects, page transitions, scroll reveals, stagger lists, or motion effects.
---

## Animation Patterns

Use framer-motion for ALL animations. Do NOT hand-write CSS transitions or keyframes.

### Import
```typescript
import { motion, AnimatePresence } from "framer-motion";
```

### Common Patterns

**Fade in on mount:**
```typescript
<motion.div
  initial={{ opacity: 0 }}
  animate={{ opacity: 1 }}
  transition={{ duration: 0.5 }}
>
```

**Slide up + fade:**
```typescript
<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.4, ease: "easeOut" }}
>
```

**Stagger children (list items animate one by one):**
```typescript
const container = {
  animate: { transition: { staggerChildren: 0.1 } },
};
const item = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
};
// <motion.ul variants={container} initial="initial" animate="animate">
//   {items.map(i => <motion.li key={i.id} variants={item}>...</motion.li>)}
// </motion.ul>
```

**Hover scale (photo cards, buttons):**
```typescript
<motion.div
  whileHover={{ scale: 1.03 }}
  whileTap={{ scale: 0.98 }}
  transition={{ type: "spring", stiffness: 300, damping: 20 }}
>
```

**Page transition with AnimatePresence:**
```typescript
<AnimatePresence mode="wait">
  <motion.div
    key={pathname}
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -10 }}
    transition={{ duration: 0.3 }}
  >
    {children}
  </motion.div>
</AnimatePresence>
```

**Scroll-triggered reveal (use in client components):**
```typescript
import { useInView } from "framer-motion";
import { useRef } from "react";

const ref = useRef(null);
const isInView = useInView(ref, { once: true, margin: "-50px" });
// <motion.div ref={ref} initial={{ opacity: 0, y: 30 }}
//   animate={isInView ? { opacity: 1, y: 0 } : {}}
//   transition={{ duration: 0.5 }}>
```

### Performance Rules
- Prefer `opacity` and `transform` (GPU-accelerated properties)
- Avoid animating `width`, `height`, `box-shadow`
- Set `once: true` on scroll reveals to avoid continuous triggers
- Use `layout` prop only when necessary (layout animations are expensive)
