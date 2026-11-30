import { Router, Response } from 'express';
import {
  db,
  ColorRecord,
  PatternRecord,
  ProjectRecord,
  UserRecord,
  ActivityLogRecord,
} from './db';
import {
  hashPassword,
  generateToken,
  authMiddleware,
  adminOnlyMiddleware,
  AuthenticatedRequest,
} from './auth';

export const apiRouter = Router();

// ==========================================
// 1. AUTHENTICATION ENDPOINTS
// ==========================================

// POST /api/auth/register
apiRouter.post('/auth/register', (req, res: Response) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      res.status(400).json({ success: false, error: 'Name, email, and password are required' });
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = Array.from(db.users.values()).find((u) => u.email.toLowerCase() === normalizedEmail);
    if (existing) {
      res.status(409).json({ success: false, error: 'User with this email already exists' });
      return;
    }

    const newUser: UserRecord = {
      id: `user-${Date.now()}`,
      name: name.trim(),
      email: normalizedEmail,
      passwordHash: hashPassword(password),
      role: 'user',
      favoriteColors: [],
      createdAt: new Date().toISOString(),
    };

    db.users.set(newUser.id, newUser);

    // Log activity
    db.activityLogs.unshift({
      id: `log-${Date.now()}`,
      userId: newUser.id,
      userName: newUser.name,
      action: 'Registered Account',
      details: 'New user joined Smart Wall Paint Visualizer.',
      timestamp: new Date().toISOString(),
    });

    const token = generateToken(newUser);

    res.status(201).json({
      success: true,
      token,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        favoriteColors: newUser.favoriteColors,
        createdAt: newUser.createdAt,
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || 'Registration failed' });
  }
});

// POST /api/auth/login
apiRouter.post('/auth/login', (req, res: Response) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      res.status(400).json({ success: false, error: 'Email and password are required' });
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = Array.from(db.users.values()).find((u) => u.email.toLowerCase() === normalizedEmail);

    if (!user || user.passwordHash !== hashPassword(password)) {
      res.status(401).json({ success: false, error: 'Invalid email or password' });
      return;
    }

    const token = generateToken(user);

    // Log activity
    db.activityLogs.unshift({
      id: `log-${Date.now()}`,
      userId: user.id,
      userName: user.name,
      action: 'Logged In',
      details: `User signed in with ${user.role} privileges.`,
      timestamp: new Date().toISOString(),
    });

    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        favoriteColors: user.favoriteColors,
        createdAt: user.createdAt,
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || 'Login failed' });
  }
});

// GET /api/auth/me
apiRouter.get('/auth/me', authMiddleware, (req: AuthenticatedRequest, res: Response) => {
  const user = db.users.get(req.user!.userId);
  if (!user) {
    res.status(404).json({ success: false, error: 'User not found' });
    return;
  }

  res.json({
    success: true,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      favoriteColors: user.favoriteColors,
      createdAt: user.createdAt,
    },
  });
});

// PUT /api/auth/favorites (toggle favorite color)
apiRouter.put('/auth/favorites', authMiddleware, (req: AuthenticatedRequest, res: Response) => {
  const { colorId } = req.body;
  const user = db.users.get(req.user!.userId);
  if (!user) {
    res.status(404).json({ success: false, error: 'User not found' });
    return;
  }

  const index = user.favoriteColors.indexOf(colorId);
  if (index >= 0) {
    user.favoriteColors.splice(index, 1);
  } else {
    user.favoriteColors.push(colorId);
  }

  res.json({ success: true, favoriteColors: user.favoriteColors });
});

// ==========================================
// 2. PROJECTS ENDPOINTS
// ==========================================

// GET /api/projects
apiRouter.get('/projects', authMiddleware, (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user!.userId;
  // If admin, can view all projects or own; here we return user's projects or all if query all=true and admin
  let userProjects = Array.from(db.projects.values()).filter(
    (p) => p.userId === userId || (req.user!.role === 'admin' && req.query.all === 'true')
  );

  // Sort by updatedAt descending
  userProjects.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

  res.json({ success: true, projects: userProjects });
});

// POST /api/projects
apiRouter.post('/projects', authMiddleware, (req: AuthenticatedRequest, res: Response) => {
  try {
    const { projectName, roomType, originalImageUrl, previewImageUrl, wallSelections, appliedColors, appliedPatterns, settings } = req.body;
    if (!projectName || !originalImageUrl) {
      res.status(400).json({ success: false, error: 'Project name and original image are required' });
      return;
    }

    const newProject: ProjectRecord = {
      id: `proj-${Date.now()}`,
      userId: req.user!.userId,
      projectName: projectName.trim(),
      roomType: roomType || 'Living Room',
      originalImageUrl,
      previewImageUrl: previewImageUrl || originalImageUrl,
      wallSelections: wallSelections || [],
      appliedColors: appliedColors || [],
      appliedPatterns: appliedPatterns || [],
      settings: settings || {
        brightness: 1.0,
        contrast: 1.0,
        feather: 4,
        blendMode: 'multiply',
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    db.projects.set(newProject.id, newProject);

    // Log activity
    db.activityLogs.unshift({
      id: `log-${Date.now()}`,
      userId: req.user!.userId,
      userName: req.user!.name,
      action: 'Saved Design Project',
      projectId: newProject.id,
      details: `Created new project "${newProject.projectName}" with ${newProject.wallSelections.length} masked wall areas.`,
      timestamp: new Date().toISOString(),
    });

    res.status(201).json({ success: true, project: newProject });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || 'Failed to save project' });
  }
});

// GET /api/projects/:id
apiRouter.get('/projects/:id', authMiddleware, (req: AuthenticatedRequest, res: Response) => {
  const project = db.projects.get(req.params.id);
  if (!project) {
    res.status(404).json({ success: false, error: 'Project not found' });
    return;
  }

  // Authorization check
  if (project.userId !== req.user!.userId && req.user!.role !== 'admin') {
    res.status(403).json({ success: false, error: 'Unauthorized to access this project' });
    return;
  }

  res.json({ success: true, project });
});

// PUT /api/projects/:id
apiRouter.put('/projects/:id', authMiddleware, (req: AuthenticatedRequest, res: Response) => {
  const project = db.projects.get(req.params.id);
  if (!project) {
    res.status(404).json({ success: false, error: 'Project not found' });
    return;
  }

  if (project.userId !== req.user!.userId && req.user!.role !== 'admin') {
    res.status(403).json({ success: false, error: 'Unauthorized to modify this project' });
    return;
  }

  const { projectName, roomType, originalImageUrl, previewImageUrl, wallSelections, appliedColors, appliedPatterns, settings } = req.body;

  if (projectName) project.projectName = projectName.trim();
  if (roomType) project.roomType = roomType;
  if (originalImageUrl) project.originalImageUrl = originalImageUrl;
  if (previewImageUrl) project.previewImageUrl = previewImageUrl;
  if (wallSelections !== undefined) project.wallSelections = wallSelections;
  if (appliedColors !== undefined) project.appliedColors = appliedColors;
  if (appliedPatterns !== undefined) project.appliedPatterns = appliedPatterns;
  if (settings !== undefined) project.settings = settings;

  project.updatedAt = new Date().toISOString();

  // Log activity
  db.activityLogs.unshift({
    id: `log-${Date.now()}`,
    userId: req.user!.userId,
    userName: req.user!.name,
    action: 'Updated Design Project',
    projectId: project.id,
    details: `Updated design "${project.projectName}".`,
    timestamp: new Date().toISOString(),
  });

  res.json({ success: true, project });
});

// DELETE /api/projects/:id
apiRouter.delete('/projects/:id', authMiddleware, (req: AuthenticatedRequest, res: Response) => {
  const project = db.projects.get(req.params.id);
  if (!project) {
    res.status(404).json({ success: false, error: 'Project not found' });
    return;
  }

  if (project.userId !== req.user!.userId && req.user!.role !== 'admin') {
    res.status(403).json({ success: false, error: 'Unauthorized to delete this project' });
    return;
  }

  db.projects.delete(req.params.id);

  db.activityLogs.unshift({
    id: `log-${Date.now()}`,
    userId: req.user!.userId,
    userName: req.user!.name,
    action: 'Deleted Project',
    projectId: req.params.id,
    details: `Deleted project "${project.projectName}".`,
    timestamp: new Date().toISOString(),
  });

  res.json({ success: true, message: 'Project successfully deleted' });
});

// ==========================================
// 3. COLOR LIBRARY ENDPOINTS
// ==========================================

// GET /api/colors
apiRouter.get('/colors', (_req, res: Response) => {
  const colorList = Array.from(db.colors.values());
  res.json({ success: true, colors: colorList });
});

// GET /api/colors/:id
apiRouter.get('/colors/:id', (req, res: Response) => {
  const color = db.colors.get(req.params.id);
  if (!color) {
    res.status(404).json({ success: false, error: 'Color not found' });
    return;
  }
  res.json({ success: true, color });
});

// POST /api/colors (Admin)
apiRouter.post('/colors', authMiddleware, adminOnlyMiddleware, (req: AuthenticatedRequest, res: Response) => {
  try {
    const { name, hex, rgb, category, recommendedRooms, availableFinishes, pairingHexes, description } = req.body;
    if (!name || !hex || !category) {
      res.status(400).json({ success: false, error: 'Name, HEX code, and category are required' });
      return;
    }

    const newColor: ColorRecord = {
      id: `col-custom-${Date.now()}`,
      name: name.trim(),
      hex: hex.toUpperCase(),
      rgb: rgb || 'rgb(200, 200, 200)',
      category,
      recommendedRooms: recommendedRooms || ['Living Room'],
      availableFinishes: availableFinishes || ['matte', 'eggshell', 'satin'],
      pairingHexes: pairingHexes || [],
      description: description || 'Custom architectural paint swatch.',
      isActive: true,
    };

    db.colors.set(newColor.id, newColor);

    db.activityLogs.unshift({
      id: `log-${Date.now()}`,
      userId: req.user!.userId,
      userName: req.user!.name,
      action: 'Created Color Swatch',
      details: `Admin added "${newColor.name}" (${newColor.hex}) in category ${newColor.category}.`,
      timestamp: new Date().toISOString(),
    });

    res.status(201).json({ success: true, color: newColor });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || 'Failed to add color' });
  }
});

// PUT /api/colors/:id (Admin)
apiRouter.put('/colors/:id', authMiddleware, adminOnlyMiddleware, (req: AuthenticatedRequest, res: Response) => {
  const color = db.colors.get(req.params.id);
  if (!color) {
    res.status(404).json({ success: false, error: 'Color not found' });
    return;
  }

  const { name, hex, rgb, category, recommendedRooms, availableFinishes, pairingHexes, description, isActive } = req.body;
  if (name) color.name = name.trim();
  if (hex) color.hex = hex.toUpperCase();
  if (rgb) color.rgb = rgb;
  if (category) color.category = category;
  if (recommendedRooms) color.recommendedRooms = recommendedRooms;
  if (availableFinishes) color.availableFinishes = availableFinishes;
  if (pairingHexes) color.pairingHexes = pairingHexes;
  if (description) color.description = description;
  if (isActive !== undefined) color.isActive = isActive;

  res.json({ success: true, color });
});

// DELETE /api/colors/:id (Admin)
apiRouter.delete('/colors/:id', authMiddleware, adminOnlyMiddleware, (_req: AuthenticatedRequest, res: Response) => {
  const color = db.colors.get(_req.params.id);
  if (!color) {
    res.status(404).json({ success: false, error: 'Color not found' });
    return;
  }

  db.colors.delete(_req.params.id);
  res.json({ success: true, message: 'Color removed successfully' });
});

// ==========================================
// 4. PATTERNS ENDPOINTS
// ==========================================

// GET /api/patterns
apiRouter.get('/patterns', (_req, res: Response) => {
  res.json({ success: true, patterns: Array.from(db.patterns.values()) });
});

// POST /api/patterns (Admin)
apiRouter.post('/patterns', authMiddleware, adminOnlyMiddleware, (req: AuthenticatedRequest, res: Response) => {
  const { name, category, description, svgPatternType, scaleSettings } = req.body;
  if (!name || !category) {
    res.status(400).json({ success: false, error: 'Name and category are required' });
    return;
  }

  const newPattern: PatternRecord = {
    id: `pat-custom-${Date.now()}`,
    name: name.trim(),
    category,
    description: description || 'Custom pattern overlay preset.',
    svgPatternType: svgPatternType || 'stripes',
    scaleSettings: scaleSettings || { min: 0.5, max: 2.5, default: 1.0 },
    isActive: true,
  };

  db.patterns.set(newPattern.id, newPattern);
  res.status(201).json({ success: true, pattern: newPattern });
});

// PUT /api/patterns/:id (Admin)
apiRouter.put('/patterns/:id', authMiddleware, adminOnlyMiddleware, (req: AuthenticatedRequest, res: Response) => {
  const pattern = db.patterns.get(req.params.id);
  if (!pattern) {
    res.status(404).json({ success: false, error: 'Pattern not found' });
    return;
  }

  const { name, category, description, scaleSettings, isActive } = req.body;
  if (name) pattern.name = name.trim();
  if (category) pattern.category = category;
  if (description) pattern.description = description;
  if (scaleSettings) pattern.scaleSettings = scaleSettings;
  if (isActive !== undefined) pattern.isActive = isActive;

  res.json({ success: true, pattern });
});

// DELETE /api/patterns/:id (Admin)
apiRouter.delete('/patterns/:id', authMiddleware, adminOnlyMiddleware, (_req: AuthenticatedRequest, res: Response) => {
  if (!db.patterns.has(_req.params.id)) {
    res.status(404).json({ success: false, error: 'Pattern not found' });
    return;
  }
  db.patterns.delete(_req.params.id);
  res.json({ success: true, message: 'Pattern deleted' });
});

// ==========================================
// 5. ADMIN & ANALYTICS ENDPOINTS
// ==========================================

// GET /api/admin/users (Admin)
apiRouter.get('/admin/users', authMiddleware, adminOnlyMiddleware, (_req: AuthenticatedRequest, res: Response) => {
  const usersList = Array.from(db.users.values()).map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    projectCount: Array.from(db.projects.values()).filter((p) => p.userId === u.id).length,
    favoriteColorsCount: u.favoriteColors.length,
    createdAt: u.createdAt,
  }));

  res.json({ success: true, users: usersList });
});

// GET /api/admin/activity (Admin)
apiRouter.get('/admin/activity', authMiddleware, adminOnlyMiddleware, (_req: AuthenticatedRequest, res: Response) => {
  res.json({ success: true, activityLogs: db.activityLogs.slice(0, 50) });
});

// GET /api/admin/analytics (Admin)
apiRouter.get('/admin/analytics', authMiddleware, adminOnlyMiddleware, (_req: AuthenticatedRequest, res: Response) => {
  const totalUsers = db.users.size;
  const totalProjects = db.projects.size;
  const totalColors = db.colors.size;
  const totalPatterns = db.patterns.size;

  // Calculate most applied colors across all projects
  const colorCounts: Record<string, number> = {};
  Array.from(db.projects.values()).forEach((proj) => {
    proj.appliedColors.forEach((hex) => {
      colorCounts[hex] = (colorCounts[hex] || 0) + 1;
    });
    proj.wallSelections.forEach((wall) => {
      if (wall.colorHex) {
        colorCounts[wall.colorHex] = (colorCounts[wall.colorHex] || 0) + 1;
      }
    });
  });

  const popularColors = Object.entries(colorCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([hex, count]) => {
      const match = Array.from(db.colors.values()).find((c) => c.hex.toLowerCase() === hex.toLowerCase());
      return {
        hex,
        name: match ? match.name : 'Custom Selection',
        count,
      };
    });

  // Calculate room distribution
  const roomDistribution: Record<string, number> = {};
  Array.from(db.projects.values()).forEach((proj) => {
    roomDistribution[proj.roomType] = (roomDistribution[proj.roomType] || 0) + 1;
  });

  res.json({
    success: true,
    analytics: {
      totalUsers,
      totalProjects,
      totalColors,
      totalPatterns,
      popularColors,
      roomDistribution,
      dailyProjectTrend: [
        { day: 'Mon', count: 12 },
        { day: 'Tue', count: 18 },
        { day: 'Wed', count: 24 },
        { day: 'Thu', count: 21 },
        { day: 'Fri', count: 32 },
        { day: 'Sat', count: 45 },
        { day: 'Sun', count: 38 },
      ],
    },
  });
});

// ==========================================
// 6. IMAGE UPLOAD VALIDATION ENDPOINT
// ==========================================

// POST /api/upload
apiRouter.post('/upload', authMiddleware, (req: AuthenticatedRequest, res: Response) => {
  try {
    const { imageBase64, filename } = req.body;
    if (!imageBase64) {
      res.status(400).json({ success: false, error: 'No image data provided' });
      return;
    }

    // Validate data URL format and MIME type
    const matches = imageBase64.match(/^data:(image\/[a-zA-Z+]+);base64,(.+)$/);
    if (!matches || matches.length !== 3) {
      res.status(400).json({ success: false, error: 'Invalid base64 image data URL' });
      return;
    }

    const mimeType = matches[1];
    const allowedMime = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'];
    if (!allowedMime.includes(mimeType.toLowerCase())) {
      res.status(400).json({
        success: false,
        error: `Unsupported image format (${mimeType}). Please upload a JPEG or PNG image.`,
      });
      return;
    }

    // Check payload size (~10MB limit)
    const base64Data = matches[2];
    const bufferLength = (base64Data.length * 3) / 4;
    if (bufferLength > 10 * 1024 * 1024) {
      res.status(400).json({ success: false, error: 'File size exceeds maximum 10MB limit.' });
      return;
    }

    // In this production environment, return the verified data URL as managed image reference
    // (Preserves resolution without external storage failure risks)
    db.activityLogs.unshift({
      id: `log-${Date.now()}`,
      userId: req.user!.userId,
      userName: req.user!.name,
      action: 'Uploaded Room Photo',
      details: `Uploaded room image (${filename || 'room.jpg'}) [${Math.round(bufferLength / 1024)} KB].`,
      timestamp: new Date().toISOString(),
    });

    res.json({
      success: true,
      imageUrl: imageBase64,
      filename: filename || 'room-photo.jpg',
      mimeType,
      sizeBytes: bufferLength,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || 'Image upload failed' });
  }
});
