# GitHub User Search - Frontend

React frontend for GitHub User Search Application.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

The app will be available at `http://localhost:3000`

## Features

- **Search GitHub Users**: Search by username, location, and/or programming language
- **Settings Modal**: Configure GitHub API token, default search values, and cache preferences
- **User Details Page**: View detailed information about GitHub users including languages from their repositories
- **Modern UI**: Built with TailwindCSS for a clean, responsive design

## Project Structure

```
src/
├── components/     # Reusable React components
├── pages/         # Page components
├── hooks/         # Custom React hooks (if needed)
├── utils/         # Utility functions (API, settings)
└── App.jsx        # Main app component with routing
```

## Environment Variables

Create a `.env` file (optional):
```
VITE_API_URL=http://localhost:5000/api
```

## Build

To build for production:
```bash
npm run build
```

To preview the production build:
```bash
npm run preview
```

