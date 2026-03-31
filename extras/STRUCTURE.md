# Frontend Folder Structure

This document describes the reorganized frontend structure following best practices.

## Directory Structure

```
frontend/
├── public/                     # Static assets (index.html, robots.txt)
├── src/
│   ├── assets/                 # Global assets
│   │   └── icons/              # SVG and icon files
│   │   └── *.jpg, *.webp      # Image files (moved from images/)
│   ├── components/             # Reusable UI fragments
│   │   ├── common/             # Smallest units (Button, Input, Tooltip)
│   │   │   ├── FeatureCard.jsx
│   │   │   ├── ReviewCard.jsx
│   │   │   ├── ServiceDescription.jsx
│   │   │   ├── ServiceImage.jsx
│   │   │   └── SmartLink.jsx
│   │   ├── layout/             # Structural (Navbar, Sidebar, Footer)
│   │   │   ├── Footer.jsx
│   │   │   ├── Layout.jsx
│   │   │   └── Navbar.jsx
│   │   └── shared/             # Components used across multiple features
│   ├── core/                   # Base configurations
│   │   ├── lib/                # Third-party library initializations
│   │   │   └── api.js          # Base API client setup
│   │   └── token-store/        # Auth and token handling
│   │       └── index.js        # Token storage utilities
│   ├── context/                # React Context providers
│   │   ├── AuthContext.jsx
│   │   └── ThemeContext.jsx
│   ├── features/               # High-level domain logic
│   │   ├── admin/              # Admin portal feature
│   │   │   └── index.jsx
│   │   ├── auth/               # Authentication feature
│   │   │   └── Login.jsx
│   │   ├── customer/           # Customer portal feature
│   │   │   └── index.jsx
│   │   ├── flow/               # Specific business logic flow
│   │   └── pages/              # Page components
│   │       ├── AboutPage.jsx
│   │       ├── ContactPage.jsx
│   │       ├── HomePage.jsx
│   │       ├── LoginPage.jsx
│   │       └── ServicesPage.jsx
│   ├── hooks/                  # Custom React hooks for logic extraction
│   ├── services/               # API interactions and external services
│   │   └── api.js              # API service layer (uses core/lib/api.js)
│   ├── utils/                  # Pure utility functions
│   │   ├── formatters/         # Data formatting (date, currency)
│   │   ├── helpers/            # Generic helper functions
│   │   ├── validation/         # Validation schemas
│   │   └── images.js           # Image imports and exports
│   ├── App.jsx                 # Root application component
│   └── main.jsx                # Entry point for React
├── dist/                       # Production build output
├── .eslintrc.json              # Linting rules for code quality
├── tsconfig.json               # TypeScript configuration (if using TS)
└── package.json                # Project dependencies
```

## Key Changes

1. **Images moved to `assets/`**: All image files are now in `src/assets/` instead of `src/images/`
2. **Core folder**: Contains base configurations like API client setup and token storage
3. **Features folder**: Domain-specific features are organized here (admin, customer, auth, pages)
4. **Reusable components**: Common components are in `components/common/`
5. **Layout components**: Structural components (Navbar, Footer, Layout) are in `components/layout/`
6. **Services layer**: API calls are separated - base setup in `core/lib/api.js`, service functions in `services/api.js`
7. **Token management**: Centralized in `core/token-store/` to keep backend disconnected

## Import Paths

- Images: `import { image1, image2 } from '../utils/images'` or `import image1 from '../assets/image.jpg'`
- Components: `import FeatureCard from '../../components/common/FeatureCard'`
- Layout: `import Layout from '../../components/layout/Layout'`
- Services: `import { authAPI } from '../../services/api'`
- Core: `import tokenStore from '../../core/token-store'`
- Context: `import { useTheme } from '../../context/ThemeContext'`

## Backend Disconnection

The frontend is kept disconnected from the backend by:
- Using environment variables for API URLs (`VITE_API_URL`)
- Centralized API client in `core/lib/api.js`
- Token storage abstraction in `core/token-store/`
- Service layer that only knows about HTTP endpoints, not backend implementation

