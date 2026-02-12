# Monochrome

Monochrome is the design system for the video upload, viewing, and streaming platform.

## What is included
- Component library built with React
- Storybook for UI development
- Tailwind CSS v4 utilities and design tokens

## Getting started
1. Install dependencies
2. Start Storybook

```bash
npm install
npm run storybook
```

## Scripts
- `npm run storybook` - run Storybook locally
- `npm run build-storybook` - build a static Storybook site
- `npm run build:css` - generate compiled Tailwind CSS
- `npm run build:css:watch` - watch and rebuild Tailwind CSS

## Project structure
- `src/` - UI components and stories
- `.storybook/` - Storybook configuration
- `src/styles/tailwind.css` - Tailwind entry and design tokens

## Design system notes
Tailwind utilities are compiled via PostCSS. If utilities are not applying in Storybook, restart Storybook after changes to `postcss.config.cjs` or `src/styles/tailwind.css`.
