const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

type FetchOptions = RequestInit & { token?: string };

async function fetchAPI<T>(endpoint: string, options: FetchOptions = {}): Promise<T> {
  const { token, headers, ...rest } = options;

  const res = await fetch(`${API_URL}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...headers,
    },
    ...rest,
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: 'Request failed' }));
    throw new Error(error.message || `HTTP ${res.status}`);
  }

  return res.json();
}

export const api = {
  // Auth
  login: (data: { email: string; password: string }) =>
    fetchAPI<any>('/auth/login', { method: 'POST', body: JSON.stringify(data) }),

  register: (data: { name: string; email: string; password: string }) =>
    fetchAPI<any>('/auth/register', { method: 'POST', body: JSON.stringify(data) }),

  // User
  getProfile: (token: string) =>
    fetchAPI<any>('/users/me', { token }),

  // Proposals
  getProposals: (token: string, params?: string) =>
    fetchAPI<any>(`/proposals${params ? `?${params}` : ''}`, { token }),

  getProposal: (token: string, id: string) =>
    fetchAPI<any>(`/proposals/${id}`, { token }),

  createProposal: (token: string, data: any) =>
    fetchAPI<any>('/proposals', { method: 'POST', token, body: JSON.stringify(data) }),

  updateProposal: (token: string, id: string, data: any) =>
    fetchAPI<any>(`/proposals/${id}`, { method: 'PATCH', token, body: JSON.stringify(data) }),

  deleteProposal: (token: string, id: string) =>
    fetchAPI<any>(`/proposals/${id}`, { method: 'DELETE', token }),

  reorderProposals: (token: string, items: { id: string; order: number }[]) =>
    fetchAPI<any>('/proposals/reorder/batch', { method: 'PATCH', token, body: JSON.stringify(items) }),

  addComment: (token: string, proposalId: string, content: string) =>
    fetchAPI<any>(`/proposals/${proposalId}/comments`, {
      method: 'POST', token, body: JSON.stringify({ content }),
    }),

  // Notifications
  getNotifications: (token: string) =>
    fetchAPI<any>('/notifications', { token }),

  getUnreadCount: (token: string) =>
    fetchAPI<any>('/notifications/unread-count', { token }),

  markAsRead: (token: string, id: string) =>
    fetchAPI<any>(`/notifications/${id}/read`, { method: 'PATCH', token }),

  // Upload
  uploadFile: async (token: string, file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch(`${API_URL}/upload`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });
    if (!res.ok) throw new Error('Upload failed');
    return res.json();
  },
};
