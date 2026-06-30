# Mission Control Dashboard 🛸

An interactive dashboard for browsing NASA data: APOD (Astronomy Picture of the Day), Mars Rover photos, and Near-Earth Objects.

## Features

- **APOD Browser** — Browse the Astronomy Picture of the Day with configurable entry counts
- **Mars Rover Gallery** — Infinite-scrolling, virtualized photo grid with advanced filtering (rover, camera, sol, earth date). Filter state is synchronized to the URL — shareable and survives refresh.
- **Near-Earth Objects** — Filterable asteroid list with diameter and hazard filters synced to URL
- **Virtualized Rendering** — Uses `react-window` (Grid + List) to handle hundreds of items smoothly
- **Infinite Scrolling** — Photos load as you scroll; no pagination clicks needed
- **Favorite Collections** — Drag-and-drop reordering with `localStorage` persistence
- **Dark / Light Theme** — Persisted across reloads via `localStorage`
- **Skeleton Loading States** — Placeholder UI while data is in flight
- **Error & Empty States** — Graceful handling of API errors and empty results

## Tech Stack

- React 19 + Vite
- Tailwind CSS v4
- React Router v7
- react-window v2 (virtualization)
- Zustand (state management)
- NASA Open APIs

## Getting Started

```bash
# Install dependencies
npm install

# (Optional) Set your NASA API key in .env
# Get a free key at https://api.nasa.gov/
cp .env.example .env

# Start dev server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `VITE_NASA_API_KEY` | `DEMO_KEY` | NASA API key (rate-limited; get a free one at api.nasa.gov) |

## Deployment

### Vercel

```bash
npm i -g vercel
vercel
```

### Netlify

```bash
npm i -g netlify-cli
ntl deploy --prod
```

## Project Structure

```
src/
├── api/            # NASA API client
├── components/
│   ├── favorites/  # Drag-and-drop favorites panel
│   ├── layout/     # Header, Layout shell
│   ├── neo/        # Asteroid card component
│   ├── rover/      # Rover photo card + filters
│   └── ui/         # Skeleton, ErrorState, EmptyState, ThemeToggle
├── pages/          # Route pages (APOD, Rover, NEO, Favorites)
├── store/          # Zustand stores (favorites, theme)
├── types/          # TypeScript type definitions (for reference)
├── utils/          # Constants (rovers, cameras)
├── App.jsx         # Router setup
└── main.jsx        # Entry point
```

## API Notes

This project uses the following NASA APIs:
- **APOD**: `https://api.nasa.gov/planetary/apod`
- **Mars Rover Photos**: `https://api.nasa.gov/mars-photos/api/v1/rovers/{rover}/photos`
- **NEO Feed**: `https://api.nasa.gov/neo/rest/v1/feed`

The `DEMO_KEY` has a rate limit of 30 requests per hour. For heavier use, get a free API key at [api.nasa.gov](https://api.nasa.gov/).
