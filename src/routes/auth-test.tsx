import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { signUp, signIn, getCurrentUser } from "../server/auth";
import { useAuth } from "../hooks/useAuth";

export const Route = createFileRoute("/auth-test")({
    component: AuthTestPage,
});

function AuthTestPage() {
    const { user } = useAuth();
    const [email, setEmail] = useState("test@example.com");
    const [password, setPassword] = useState("password123");
    const [username, setUsername] = useState("testuser");
    const [result, setResult] = useState<any>(null);
    const [loading, setLoading] = useState(false);

    const testSignUp = async () => {
        setLoading(true);
        setResult(null);
        try {
            const data = await signUp({
                data: {
                    email,
                    password,
                    username,
                    displayName: username,
                },
            });
            setResult({ type: "signup", data });
        } catch (error: any) {
            setResult({ type: "signup", error: error.message, stack: error.stack });
        } finally {
            setLoading(false);
        }
    };

    const testSignIn = async () => {
        setLoading(true);
        setResult(null);
        try {
            const data = await signIn({ data: { email, password } });
            setResult({ type: "signin", data });
        } catch (error: any) {
            setResult({ type: "signin", error: error.message, stack: error.stack });
        } finally {
            setLoading(false);
        }
    };

    const testGetUser = async () => {
        setLoading(true);
        setResult(null);
        try {
            const data = await getCurrentUser();
            setResult({ type: "getUser", data });
        } catch (error: any) {
            setResult({ type: "getUser", error: error.message, stack: error.stack });
        } finally {
            setLoading(false);
        }
    };

    const checkEnvVars = () => {
        const envVars = {
            VITE_SUPABASE_URL: import.meta.env.VITE_SUPABASE_URL || "NOT SET",
            VITE_SUPABASE_ANON_KEY: import.meta.env.VITE_SUPABASE_ANON_KEY
                ? "***" + import.meta.env.VITE_SUPABASE_ANON_KEY.slice(-4)
                : "NOT SET",
            DATABASE_URL: import.meta.env.DATABASE_URL ? "SET" : "NOT SET",
        };
        setResult({ type: "env", data: envVars });
    };

    return (
        <div className="container mx-auto py-8 px-4">
            <Card className="max-w-2xl mx-auto">
                <CardHeader>
                    <CardTitle>Auth Diagnostic Tool</CardTitle>
                    {user && (
                        <div className="text-sm text-green-600 mt-2">
                            ✓ Logged in as: {user.email} (@{user.username})
                        </div>
                    )}
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium mb-1">Email</label>
                            <Input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="test@example.com"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1">Password</label>
                            <Input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="password123"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1">Username</label>
                            <Input
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                placeholder="testuser"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <Button onClick={testSignUp} disabled={loading}>
                            Test Sign Up
                        </Button>
                        <Button onClick={testSignIn} disabled={loading}>
                            Test Sign In
                        </Button>
                        <Button onClick={testGetUser} disabled={loading}>
                            Test Get User
                        </Button>
                        <Button onClick={checkEnvVars} variant="outline">
                            Check Env Vars
                        </Button>
                    </div>

                    {result && (
                        <div className="mt-6">
                            <h3 className="font-semibold mb-2">Result:</h3>
                            <pre className="bg-gray-100 p-4 rounded overflow-auto text-xs max-h-96">
                                {JSON.stringify(result, null, 2)}
                            </pre>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
