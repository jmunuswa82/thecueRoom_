'use client';
import { useState, useEffect } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { useAuth } from '@/firebase';

export interface UserState {
  user: User | null;
  isUserLoading: boolean;
  userError: Error | null;
}

export function useUser() {
  const [userState, setUserState] = useState<UserState>({
    user: null,
    isUserLoading: true,
    userError: null,
  });

  const auth = useAuth();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      (user) => {
        setUserState({
          user: user,
          isUserLoading: false,
          userError: null,
        });
      },
      (error) => {
        setUserState({
          user: null,
          isUserLoading: false,
          userError: error,
        });
      }
    );
    return () => unsubscribe();
  }, [auth]);

  return userState;
}
