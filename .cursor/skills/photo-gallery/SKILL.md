---
description: Build photo gallery layouts, lightbox viewers, and image grids. Use when the user asks for photo display, image gallery, lightbox, masonry layout, photo wall, or image grid.
---

## Photo Gallery Patterns

Build photo displays optimized for a personal photo website. Use next/image for all images.

### Image Component Rule
```typescript
import Image from "next/image";
// Always: <Image src={url} alt={title} width={800} height={600} className="object-cover" />
// Never: <img src={url} />
```

### Photo Grid (responsive)
```typescript
<div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
  {photos.map((photo) => (
    <PhotoCard key={photo.id} {...photo} />
  ))}
</div>
```

### Masonry-style Layout
Use CSS columns for a simple masonry effect:
```typescript
<div className="columns-2 sm:columns-3 md:columns-4 gap-4 space-y-4">
  {photos.map((photo) => (
    <div key={photo.id} className="break-inside-avoid">
      <PhotoCard {...photo} />
    </div>
  ))}
</div>
```

### Lightbox Modal
When building a lightbox:
- Overlay: fixed inset-0 bg-black/80 z-50
- Image: max-w-[90vw] max-h-[90vh] object-contain
- Close: X button top-right + click overlay to close
- Navigation: left/right arrows for prev/next
- AnimatePresence for open/close transition

### Empty State
When no photos: show EmptyState component with 📷 icon and "还没有照片" message.

### Loading State
When loading photos: show LoadingSpinner in center of grid area.

### PhotoCard Component
Use `src/components/PhotoCard.tsx` for individual photo cards. It includes:
- next/image for optimized loading
- framer-motion hover scale effect
- Title overlay on hover
- Lazy loading via next/image built-in

### Lazy Loading
- Use `loading="lazy"` (default in next/image)
- Use `placeholder="blur"` with blurDataURL for better UX (or omit for now)
- Use `sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"` for responsive srcset
