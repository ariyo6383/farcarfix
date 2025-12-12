import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      // Optionally redirect to login
    }
    return Promise.reject(error);
  }
);

// API Methods
export const apiService = {
  // Health check
  healthCheck: async () => {
    const response = await axios.get(`${API_URL.replace('/api', '')}/health`);
    return response.data;
  },

  // Search vehicle issues
  searchIssues: async (query: string, component?: string, severity?: string) => {
    const params = new URLSearchParams();
    if (query) params.append('query', query);
    if (component) params.append('component', component);
    if (severity) params.append('severity', severity);
    
    const response = await api.get(`/diagnosis/issues/search?${params.toString()}`);
    return response.data;
  },

  // Get issue by ID
  getIssueById: async (issueId: string) => {
    const response = await api.get(`/diagnosis/issues/${issueId}`);
    return response.data;
  },

  // Upload image for diagnosis (requires authentication)
  uploadImageForDiagnosis: async (
    imageFile: File,
    description?: string,
    location?: { lat: number; long: number }
  ) => {
    const formData = new FormData();
    formData.append('image', imageFile);
    if (description) formData.append('user_description', description);
    if (location) {
      formData.append('location_lat', location.lat.toString());
      formData.append('location_long', location.long.toString());
    }

    const response = await api.post('/diagnosis/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Get diagnosis history (requires authentication)
  getDiagnosisHistory: async (page = 1, limit = 10, status?: string) => {
    const params = new URLSearchParams();
    params.append('page', page.toString());
    params.append('limit', limit.toString());
    if (status) params.append('status', status);

    const response = await api.get(`/diagnosis/history?${params.toString()}`);
    return response.data;
  },

  // Get diagnosis by report ID (requires authentication)
  getDiagnosisByReportId: async (reportId: string) => {
    const response = await api.get(`/diagnosis/reports/${reportId}`);
    return response.data;
  },

  // Auth methods
  auth: {
    register: async (userData: {
      email: string;
      password: string;
      full_name: string;
      phone?: string;
    }) => {
      const response = await api.post('/auth/register', userData);
      return response.data;
    },

    login: async (email: string, password: string) => {
      const response = await api.post('/auth/login', { email, password });
      if (response.data.access_token) {
        localStorage.setItem('access_token', response.data.access_token);
        localStorage.setItem('refresh_token', response.data.refresh_token);
      }
      return response.data;
    },

    logout: async () => {
      try {
        await api.post('/auth/logout');
      } finally {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
      }
    },

    refreshToken: async () => {
      const refreshToken = localStorage.getItem('refresh_token');
      const response = await api.post('/auth/refresh', { refresh_token: refreshToken });
      if (response.data.access_token) {
        localStorage.setItem('access_token', response.data.access_token);
      }
      return response.data;
    },
  },

  // Mechanic methods
  mechanics: {
    findNearby: async (lat: number, long: number, radius = 10) => {
      const response = await api.get(`/mechanics/nearby?lat=${lat}&long=${long}&radius=${radius}`);
      return response.data;
    },

    requestMechanic: async (data: {
      mechanic_id: string;
      issue_description: string;
      location_lat: number;
      location_long: number;
      urgency_level: 'low' | 'medium' | 'high';
    }) => {
      const response = await api.post('/mechanics/request', data);
      return response.data;
    },

    getRequestStatus: async (requestId: string) => {
      const response = await api.get(`/mechanics/requests/${requestId}`);
      return response.data;
    },
  },
};

export default api;
