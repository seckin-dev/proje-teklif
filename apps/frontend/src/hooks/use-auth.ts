'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { auth } from '@/lib/auth';

export function useAuth() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = auth.getUser();
    if (stored) setUser(stored);
    setLoading(false);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const res = await api.login({ email, password });
    auth.setTokens(res.accessToken, res.refreshToken);
    auth.setUser(res.user);
    setUser(res.user);
    router.push('/proposals');
  }, [router]);

  const register = useCallback(async (name: string, email: string, password: string) => {
    const res = await api.register({ name, email, password });
    auth.setTokens(res.accessToken, res.refreshToken);
    auth.setUser(res.user);
    setUser(res.user);
    router.push('/proposals');
  }, [router]);

  const logout = useCallback(() => {
    auth.clear();
    setUser(null);
    router.push('/login');
  }, [router]);

  return { user, loading, login, register, logout, token: auth.getToken() };
}
