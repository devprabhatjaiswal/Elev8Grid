
export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(`/api/auth${path}`, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new ApiError(
      data?.error || 'Something went wrong',
      response.status
    );
  }

  return data as T;
}

export const authApi = {
  register(name: string, email: string, password: string) {
    return request<{ user: User }>('/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    });
  },

  login(email: string, password: string) {
    return request<{ user: User }>('/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  me() {
    return request<{ user: User }>('/me');
  },

  logout() {
    return request<{ message: string }>('/logout', {
      method: 'POST',
    });
  },
};
