import { createContext, useContext, ReactNode } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getCurrentUser, signIn as signInFn, signUp as signUpFn, signOut as signOutFn } from "../server/auth";
import type { User } from "@prisma/client";

type AuthUser = Pick<
  User,
  "id" | "email" | "username" | "displayName" | "avatarUrl" | "city" | "isVerified" | "rating" | "ratingCount" | "createdAt"
> | null;

interface AuthContextType {
  user: AuthUser;
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signUp: (data: { email: string; password: string; username: string; displayName?: string }) => Promise<{ success: boolean; error?: string }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();

  const { data: user, isLoading } = useQuery({
    queryKey: ["auth", "user"],
    queryFn: () => getCurrentUser(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const signInMutation = useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) => signInFn({ data: { email, password } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["auth", "user"] });
    },
  });

  const signUpMutation = useMutation({
    mutationFn: (data: { email: string; password: string; username: string; displayName?: string }) => signUpFn({ data }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["auth", "user"] });
    },
  });

  const signOutMutation = useMutation({
    mutationFn: () => signOutFn(),
    onSuccess: () => {
      queryClient.setQueryData(["auth", "user"], null);
    },
  });

  const signIn = async (email: string, password: string) => {
    const result = await signInMutation.mutateAsync({ email, password });
    return result;
  };

  const signUp = async (data: { email: string; password: string; username: string; displayName?: string }) => {
    const result = await signUpMutation.mutateAsync(data);
    return result;
  };

  const signOut = async () => {
    await signOutMutation.mutateAsync();
  };

  return (
    <AuthContext.Provider
      value={{
        user: user || null,
        isLoading,
        signIn,
        signUp,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
