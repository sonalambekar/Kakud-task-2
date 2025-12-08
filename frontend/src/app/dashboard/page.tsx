'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import api from '@/lib/api';

interface User {
    id: number;
    name: string;
    email: string;
    createdAt: string;
}

export default function DashboardPage() {
    const router = useRouter();
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const response = await api.get('/me');
                setUser(response.data);
            } catch (error) {
                // If unauthorized, redirect to signin
                router.push('/signin');
            } finally {
                setIsLoading(false);
            }
        };

        fetchUser();
    }, [router]);

    const handleLogout = () => {
        // Clear cookie by redirecting to signin
        // In a real app, you'd call a logout endpoint
        document.cookie = 'token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
        router.push('/signin');
    };

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    if (!user) {
        return null;
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
            <nav className="bg-white shadow-sm border-b">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                            Dashboard
                        </h1>
                        <Button variant="outline" onClick={handleLogout}>
                            Logout
                        </Button>
                    </div>
                </div>
            </nav>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="bg-white rounded-2xl shadow-xl p-8 space-y-6">
                    <div className="border-b pb-4">
                        <h2 className="text-2xl font-bold text-gray-900">Welcome, {user.name}! 👋</h2>
                        <p className="text-gray-600 mt-1">You're successfully authenticated</p>
                    </div>

                    <div className="grid gap-4">
                        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 border border-blue-100">
                            <h3 className="text-sm font-medium text-gray-700 mb-1">Name</h3>
                            <p className="text-lg font-semibold text-gray-900">{user.name}</p>
                        </div>

                        <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg p-6 border border-purple-100">
                            <h3 className="text-sm font-medium text-gray-700 mb-1">Email</h3>
                            <p className="text-lg font-semibold text-gray-900">{user.email}</p>
                        </div>


                        <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-6 border border-green-100">
                            <h3 className="text-sm font-medium text-gray-700 mb-1">User ID</h3>
                            <p className="text-lg font-semibold text-gray-900">{user.id}</p>
                        </div>

                        <div className="bg-gradient-to-r from-orange-50 to-amber-50 rounded-lg p-6 border border-orange-100">
                            <h3 className="text-sm font-medium text-gray-700 mb-1">Member Since</h3>
                            <p className="text-lg font-semibold text-gray-900">
                                {new Date(user.createdAt).toLocaleDateString('en-US', {
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric',
                                })}
                            </p>
                        </div>
                    </div>

                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-6">
                        <p className="text-sm text-blue-800">
                            🔒 This is a protected route. Only authenticated users can access this page.
                        </p>
                    </div>
                </div>
            </main>
        </div>
    );
}
