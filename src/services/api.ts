import {
  User,
  Project,
  ColorSwatch,
  PatternPreset,
  ActivityLog,
  AnalyticsData,
} from '../types';

const TOKEN_KEY = 'swpv_auth_token';

export const apiService = {
  getToken(): string | null {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },

  setToken(token: string) {
    try {
      localStorage.setItem(TOKEN_KEY, token);
    } catch (e) {
      console.error('Failed to save token to localStorage', e);
    }
  },

  removeToken() {
    try {
      localStorage.removeItem(TOKEN_KEY);
    } catch (e) {
      console.error('Failed to remove token from localStorage', e);
    }
  },

  getHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    const token = this.getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
  },

  // Auth
  async register(name: string, email: string, password: string): Promise<{ user: User; token: string }> {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.error || 'Registration failed');
    this.setToken(data.token);
    return data;
  },

  async login(email: string, password: string): Promise<{ user: User; token: string }> {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.error || 'Login failed');
    this.setToken(data.token);
    return data;
  },

  async getMe(): Promise<User | null> {
    const token = this.getToken();
    if (!token) return null;
    try {
      const res = await fetch('/api/auth/me', {
        headers: this.getHeaders(),
      });
      const data = await res.json();
      if (data.success && data.user) return data.user;
      return null;
    } catch {
      return null;
    }
  },

  async toggleFavoriteColor(colorId: string): Promise<string[]> {
    const res = await fetch('/api/auth/favorites', {
      method: 'PUT',
      headers: this.getHeaders(),
      body: JSON.stringify({ colorId }),
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.error || 'Failed to update favorite');
    return data.favoriteColors;
  },

  // Projects
  async getProjects(all = false): Promise<Project[]> {
    const res = await fetch(`/api/projects${all ? '?all=true' : ''}`, {
      headers: this.getHeaders(),
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.error || 'Failed to fetch projects');
    return data.projects;
  },

  async getProject(id: string): Promise<Project> {
    const res = await fetch(`/api/projects/${id}`, {
      headers: this.getHeaders(),
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.error || 'Project not found');
    return data.project;
  },

  async saveProject(projectData: Partial<Project>): Promise<Project> {
    const res = await fetch('/api/projects', {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(projectData),
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.error || 'Failed to save project');
    return data.project;
  },

  async updateProject(id: string, projectData: Partial<Project>): Promise<Project> {
    const res = await fetch(`/api/projects/${id}`, {
      method: 'PUT',
      headers: this.getHeaders(),
      body: JSON.stringify(projectData),
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.error || 'Failed to update project');
    return data.project;
  },

  async deleteProject(id: string): Promise<void> {
    const res = await fetch(`/api/projects/${id}`, {
      method: 'DELETE',
      headers: this.getHeaders(),
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.error || 'Failed to delete project');
  },

  // Colors
  async getColors(): Promise<ColorSwatch[]> {
    const res = await fetch('/api/colors');
    const data = await res.json();
    if (!data.success) throw new Error(data.error || 'Failed to fetch colors');
    return data.colors;
  },

  async addColor(color: Partial<ColorSwatch>): Promise<ColorSwatch> {
    const res = await fetch('/api/colors', {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(color),
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.error || 'Failed to add color');
    return data.color;
  },

  async updateColor(id: string, color: Partial<ColorSwatch>): Promise<ColorSwatch> {
    const res = await fetch(`/api/colors/${id}`, {
      method: 'PUT',
      headers: this.getHeaders(),
      body: JSON.stringify(color),
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.error || 'Failed to update color');
    return data.color;
  },

  async deleteColor(id: string): Promise<void> {
    const res = await fetch(`/api/colors/${id}`, {
      method: 'DELETE',
      headers: this.getHeaders(),
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.error || 'Failed to delete color');
  },

  // Patterns
  async getPatterns(): Promise<PatternPreset[]> {
    const res = await fetch('/api/patterns');
    const data = await res.json();
    if (!data.success) throw new Error(data.error || 'Failed to fetch patterns');
    return data.patterns;
  },

  async addPattern(pattern: Partial<PatternPreset>): Promise<PatternPreset> {
    const res = await fetch('/api/patterns', {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(pattern),
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.error || 'Failed to add pattern');
    return data.pattern;
  },

  async updatePattern(id: string, pattern: Partial<PatternPreset>): Promise<PatternPreset> {
    const res = await fetch(`/api/patterns/${id}`, {
      method: 'PUT',
      headers: this.getHeaders(),
      body: JSON.stringify(pattern),
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.error || 'Failed to update pattern');
    return data.pattern;
  },

  async deletePattern(id: string): Promise<void> {
    const res = await fetch(`/api/patterns/${id}`, {
      method: 'DELETE',
      headers: this.getHeaders(),
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.error || 'Failed to delete pattern');
  },

  // Admin
  async getAdminUsers(): Promise<{ id: string; name: string; email: string; role: string; projectCount: number; favoriteColorsCount: number; createdAt: string }[]> {
    const res = await fetch('/api/admin/users', {
      headers: this.getHeaders(),
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.error || 'Failed to fetch users');
    return data.users;
  },

  async getAdminAnalytics(): Promise<AnalyticsData> {
    const res = await fetch('/api/admin/analytics', {
      headers: this.getHeaders(),
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.error || 'Failed to fetch analytics');
    return data.analytics;
  },

  async getAdminActivity(): Promise<ActivityLog[]> {
    const res = await fetch('/api/admin/activity', {
      headers: this.getHeaders(),
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.error || 'Failed to fetch activity');
    return data.activityLogs;
  },

  // Image Upload
  async uploadImage(imageBase64: string, filename: string): Promise<string> {
    const res = await fetch('/api/upload', {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ imageBase64, filename }),
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.error || 'Failed to upload image');
    return data.imageUrl;
  },
};
