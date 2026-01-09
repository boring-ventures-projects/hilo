import { createServerFn } from "@tanstack/react-start";
import { getCookie, setCookie, deleteCookie } from "@tanstack/react-start/server";
import { createServerSupabaseClient } from "../lib/supabase";
import { prisma } from "../lib/prisma";

// Helper to get Supabase client with cookies
function getSupabaseClient() {
  return createServerSupabaseClient({
    get: (name: string) => {
      const cookie = getCookie(name);
      return cookie !== undefined ? String(cookie) : undefined;
    },
    set: (name: string, value: string, options: unknown) => {
      setCookie(name, value, options as Parameters<typeof setCookie>[2]);
    },
    remove: (name: string, options: unknown) => {
      deleteCookie(name, options as Parameters<typeof deleteCookie>[1]);
    },
  });
}

// Get current user
export const getCurrentUser = createServerFn({ method: "GET" })
  .handler(async () => {
    const supabase = getSupabaseClient();

    const {
      data: { user: authUser },
      error,
    } = await supabase.auth.getUser();

    if (error || !authUser) {
      return null;
    }

    // Get user from our database
    const user = await prisma.user.findUnique({
      where: { id: authUser.id },
      select: {
        id: true,
        email: true,
        username: true,
        displayName: true,
        avatarUrl: true,
        city: true,
        isVerified: true,
        rating: true,
        ratingCount: true,
        createdAt: true,
      },
    });

    return user;
  });

// Sign up with email and password
export const signUp = createServerFn({ method: "POST" })
  .inputValidator((data: {
    email: string;
    password: string;
    username: string;
    displayName?: string;
  }) => data)
  .handler(async ({ data }) => {
    const { email, password, username, displayName } = data;
    const supabase = getSupabaseClient();

    // Check if username is already taken
    const existingUser = await prisma.user.findUnique({
      where: { username },
    });

    if (existingUser) {
      return {
        success: false,
        error: "Username already taken",
      };
    }

    // Create auth user in Supabase
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          username,
          display_name: displayName || username,
        },
      },
    });

    if (authError) {
      return {
        success: false,
        error: authError.message,
      };
    }

    if (!authData.user) {
      return {
        success: false,
        error: "Failed to create user",
      };
    }

    // Create user in our database
    try {
      await prisma.user.create({
        data: {
          id: authData.user.id,
          email: authData.user.email!,
          username,
          displayName: displayName || username,
        },
      });

      return {
        success: true,
        user: authData.user,
      };
    } catch (error: unknown) {
      // If user creation fails, try to delete the auth user
      await supabase.auth.admin.deleteUser(authData.user.id);

      return {
        success: false,
        error: error instanceof Error ? error.message : "Failed to create user profile",
      };
    }
  });

// Sign in with email and password
export const signIn = createServerFn({ method: "POST" })
  .inputValidator((data: { email: string; password: string }) => data)
  .handler(async ({ data }) => {
    const { email, password } = data;
    const supabase = getSupabaseClient();

    const { data: authData, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return {
        success: false,
        error: error.message,
      };
    }

    return {
      success: true,
      user: authData.user,
    };
  });

// Sign out
export const signOut = createServerFn({ method: "POST" })
  .handler(async () => {
    const supabase = getSupabaseClient();

    const { error } = await supabase.auth.signOut();

    if (error) {
      return {
        success: false,
        error: error.message,
      };
    }

    return {
      success: true,
    };
  });

// Sign in with OAuth (Google)
export const signInWithGoogle = createServerFn({ method: "POST" })
  .handler(async () => {
    const supabase = getSupabaseClient();

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${process.env.VITE_APP_URL || "http://localhost:3000"}/auth/callback`,
      },
    });

    if (error) {
      return {
        success: false,
        error: error.message,
      };
    }

    return {
      success: true,
      url: data.url,
    };
  });

// Handle OAuth callback and sync user to database
export const handleAuthCallback = createServerFn({ method: "GET" })
  .handler(async () => {
    const supabase = getSupabaseClient();

    const {
      data: { user: authUser },
    } = await supabase.auth.getUser();

    if (!authUser) {
      return {
        success: false,
        error: "No user found",
      };
    }

    // Check if user exists in our database
    const existingUser = await prisma.user.findUnique({
      where: { id: authUser.id },
    });

    if (!existingUser) {
      // Create user in our database
      const username = authUser.user_metadata?.username || authUser.email?.split("@")[0] || `user_${authUser.id.slice(0, 8)}`;

      await prisma.user.create({
        data: {
          id: authUser.id,
          email: authUser.email!,
          username,
          displayName: authUser.user_metadata?.display_name || authUser.user_metadata?.full_name || username,
          avatarUrl: authUser.user_metadata?.avatar_url,
        },
      });
    }

    return {
      success: true,
      user: authUser,
    };
  });
