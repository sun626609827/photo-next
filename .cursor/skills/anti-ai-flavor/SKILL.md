---
description: Guide for writing natural, non-AI-sounding code and copy. Use when generating UI text, writing comments, or creating content that should feel human and personal.
---

## Anti AI-Flavor Guidelines

This is a personal website for a couple. Content must feel warm, personal, and human — never generic or robotic.

### Copy / UI Text
- **Natural Chinese**, not translated-from-English tone
- Use warm, intimate language suitable for a couple's website
- ❌ "点击这里以浏览我们的精彩照片集锦，体验无与伦比的视觉盛宴。"
- ✅ "一起走过的日子"

- ❌ "数据加载中，请稍候..."  
- ✅ "正在加载..."

- ❌ "该相册暂无内容，请添加照片以丰富您的相册。"
- ✅ "还没有照片，去拍一张吧。"

- ❌ "恭喜！操作成功完成。"
- ✅ "保存好了"

### Code Style
- No unnecessary comments explaining obvious code
- No over-engineered abstractions ("premature optimization is the root of all evil")
- No redundant error messages — keep them short and Chinese
- No `// TODO: implement this later` comments — either do it or don't mention it
- No "best practice" patterns that don't fit this specific project's scale

### Component Names
- Use descriptive but concise names — no enterprise-Java-style names
- ❌ `PhotoGalleryWithInfiniteScrollAndLazyLoadingContainer`
- ✅ `PhotoGrid`

### Avoid
- `console.log` for user-facing events — use proper UI feedback
- Overly formal validation messages
- Marketing-speak or buzzwords ("leverage", "utilize", "robust", "scalable")
- Gratuitous emoji spam — one emoji is fine, five is not
- Comment blocks longer than the code they describe
