# Smart Wall Paint Visualizer

> Premium 3D Virtual Interior Painting Platform & Real Room Photo Wall Visualizer  
> Developed as a professional project for the Unified Mentor internship.

---

## 1. Project Overview

**Smart Wall Paint Visualizer** is a high-end architectural visualization and interior paint simulation application. Inspired by tools like the Behr Paint Visualizer, this application delivers an original, luxury architectural experience:

1. **Real Room Photo Visualizer**: Upload real interior photography, use custom Polygon Mask or freehand Brush tools to select wall contours, and simulate realistic paint application with lighting and shadow preservation (`multiply` and `soft-light` canvas compositing).
2. **Interactive 3D Room Studio**: Interactive Three.js 3D room with 4 configurable presets (Living Room, Master Bedroom, Modern Kitchen, Minimalist Studio), customizable wall dimensions, individual wall paint assignment, sheen simulation (Matte, Satin, Glossy), dynamic lighting moods (Daylight 5500K, Golden Hour 3500K, Twilight 2800K), orbit/zoom/pan controls, and an ergonomic collapsible bottom dock.
3. **Before-and-After Comparison**: Real-time draggable split slider, side-by-side mode, and 4K high-resolution PNG export.
4. **Curated Color Library**: 42 designer paint pigments spanning 9 architectural families (Warm Neutrals, Cool Neutrals, Whites & Creams, Earthy Tones, Blues, Greens, Pastels, Bold Accents, Modern Luxury) with exact HEX/RGB values, finish options, and harmonious palette suggestions.
5. **Wallpaper & Texture Presets**: Slat wood paneling, herringbone parquet, limewash plaster, and chevron patterns with live scale and opacity adjustment.
6. **Project Management & Cloud Sync**: Save room designs with wall mask data, reopen, duplicate, and delete designs.
7. **Role-Based Security & Admin Dashboard**: REST API with JWT authentication, password hashing, admin management for colors and patterns, real-time activity audit logs, and analytics.

---

## 2. Tech Stack

- **Frontend**:
  - React 19 + TypeScript on Vite
  - Tailwind CSS v4 styling
  - Three.js (r186+) with `RoomEnvironment` PMREM lighting & PBR physical materials
  - HTML5 Canvas 2D & SVG for polygon masking, brush strokes, and realistic luminosity blending
  - Lucide icons
- **Backend**:
  - Node.js & Express.js
  - REST API architecture
  - Cryptographic password hashing (SHA-256 / PBKDF2) & JWT authentication
  - Role-based authorization (`user` vs `admin`)
  - Image upload validation (MIME, size cap, dimensions)
- **Database & Persistence**:
  - Mongoose-compatible schema definitions (`User`, `Project`, `Color`, `Pattern`, `ActivityLog`)
  - Persistent store with pre-seeded demo accounts, 42 curated colors, wallpaper patterns, sample projects, and activity logs.

---

## 3. Demo Credentials

For immediate testing, use the 1-click shortcuts in the Sign In modal or enter:
- **Designer Account (Julian Mercer)**:
  - Email: `demo@smartpaint.com`
  - Password: `password123`
- **Architect / Admin Account (Eleanor Vance)**:
  - Email: `admin@smartpaint.com`
  - Password: `admin123`

---

## 4. REST API Endpoints

### Authentication
- `POST /api/auth/register` — Register a new designer account
- `POST /api/auth/login` — Sign in and obtain JWT bearer token
- `GET /api/auth/me` — Retrieve active profile and favorite colors
- `PUT /api/auth/favorites` — Toggle favorite paint color

### Projects
- `GET /api/projects` — List user's saved room designs
- `POST /api/projects` — Save new room design with wall selections
- `GET /api/projects/:id` — Get single project details
- `PUT /api/projects/:id` — Update project name or wall masks
- `DELETE /api/projects/:id` — Delete project

### Colors
- `GET /api/colors` — Retrieve 42 curated designer swatches
- `GET /api/colors/:id` — Get single swatch details
- `POST /api/colors` — (Admin) Add new paint color
- `PUT /api/colors/:id` — (Admin) Edit paint color
- `DELETE /api/colors/:id` — (Admin) Delete color

### Patterns
- `GET /api/patterns` — List architectural pattern presets
- `POST /api/patterns` — (Admin) Add new pattern
- `DELETE /api/patterns/:id` — (Admin) Delete pattern

### Admin & Analytics
- `GET /api/admin/users` — List registered users and project counts
- `GET /api/admin/analytics` — Platform statistics, room distribution, popular colors
- `GET /api/admin/activity` — Real-time user action logs

### Uploads
- `POST /api/upload` — Validate and process room photo (MIME check, 10MB limit)

---

## 5. Local Setup & Execution

```bash
# 1. Install dependencies
npm install

# 2. Run dev server (Express + Vite on port 3000)
npm run dev

# 3. Production build
npm run build

# 4. Start production server
npm start
```

---

## 6. Environment Variables

Create a `.env` file based on `.env.example`:
```env
PORT=3000
NODE_ENV=development
JWT_SECRET=your-secure-jwt-secret-key-here
```
