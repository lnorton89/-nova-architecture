# NOVA Architecture Documentation

A modern Astro-based documentation site for the NOVA home automation architecture.

## Features

- **Modern Astro Stack** - Built with the latest Astro 5.x and cutting-edge packages
- **Component Library Theme** - Shadcn/ui-inspired design system with CSS variables
- **Lucide Icons** - Beautiful, consistent iconography throughout
- **Responsive Design** - Mobile-first with collapsible sidebar navigation
- **Syntax Highlighting** - Code blocks with Shiki dark theme
- **Smooth Animations** - Hover effects and transitions on all interactive elements
- **Modular Content** - Markdown content broken into logical sections

## Project Structure

```
nova-architecture/
├── src/
│   ├── components/          # Astro components
│   │   ├── Header.astro     # Site header with logo
│   │   ├── Sidebar.astro    # Navigation sidebar
│   │   ├── ContentCard.astro # Reusable card component
│   │   └── HierarchyDiagram.astro # Architecture diagram
│   ├── content/             # Markdown content files
│   │   ├── 00-home.mdx
│   │   ├── 01-design-principles.mdx
│   │   ├── 02-namespaces.mdx
│   │   ├── 03-infrastructure.mdx
│   │   ├── 04-music.mdx
│   │   ├── 05-lighting.mdx
│   │   ├── 06-orchestration.mdx
│   │   ├── 07-control.mdx
│   │   ├── 08-common.mdx
│   │   ├── 09-monorepo.mdx
│   │   ├── 10-docker.mdx
│   │   ├── 11-packages.mdx
│   │   ├── 12-security.mdx
│   │   ├── 13-development.mdx
│   │   ├── 14-extending.mdx
│   │   └── 15-roadmap.mdx
│   ├── layouts/
│   │   └── BaseLayout.astro # Main layout wrapper
│   ├── pages/
│   │   └── index.astro      # Home page
│   ├── styles/
│   │   ├── theme.css        # CSS variables & design tokens
│   │   ├── components.css   # Component styles
│   │   ├── diagram.css      # Hierarchy diagram styles
│   │   └── global.css       # Global imports & utilities
│   └── content.config.ts    # Content collection config
├── astro.config.mjs         # Astro configuration
├── package.json
└── tsconfig.json
```

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or pnpm

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

The dev server will start at `http://localhost:4321`

## Theme System

The theme uses CSS custom properties for easy customization:

### Colors

```css
/* Backgrounds */
--bg-base:        #07070d;
--bg-surface:     #0e0e18;
--bg-surface-2:   #12121e;

/* Domain Colors */
--color-red:     #ff4f5e;
--color-orange:  #ff8c42;
--color-yellow:  #f5c518;
--color-green:   #2ecc71;
--color-blue:    #3fa9f5;
--color-indigo:  #7b7dff;
--color-violet:  #c07aff;
```

### Typography

```css
--font-display: 'Google Sans', system-ui, sans-serif;
--font-sans:    'Google Sans Text', system-ui, sans-serif;
--font-mono:    'Google Sans Mono', monospace;
```

## Components

### HierarchyDiagram

Visual representation of the NOVA architecture layers:
- Control Layer (violet)
- Orchestration Layer (indigo)
- Domain Services (orange/yellow)
- Infrastructure Layer (green)

### ContentCard

Reusable card component for displaying services:

```astro
<ContentCard
  title="Music Provider"
  package="@nova/music-provider"
  description="Source multiplexer for audio streams"
  domain="music"
/>
```

## Adding Content

1. Create a new `.mdx` file in `src/content/`
2. Add frontmatter with `title` and `order`:

```mdx
---
title: My New Section
order: 16
---

## My New Section

Content here...
```

3. The navigation will automatically update

## Customization

### Adding New Icons

Import from `@lucide/astro`:

```astro
import { Music, Lightbulb, Cpu } from '@lucide/astro';
```

### Modifying Colors

Edit `src/styles/theme.css` to change the color scheme.

### Adding New Components

Create `.astro` files in `src/components/` and import them in your content.

## License

MIT
