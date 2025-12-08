'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function Home() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 px-4 py-8">
      <div className="w-full max-w-4xl">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent mb-4">
            Welcome to Auth System
          </h1>
          <p className="text-gray-600 text-xl md:text-2xl mb-8">
            Secure authentication with Next.js & Express
          </p>
          <p className="text-gray-500 text-lg max-w-2xl mx-auto">
            A full-stack authentication system with JWT tokens, password hashing, and protected routes. Built with modern technologies for security and performance.
          </p>
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
          <Link href="/signup">
            <Button variant="primary" className="w-full sm:w-auto px-8 py-6 text-lg">
              Get Started →
            </Button>
          </Link>
          <Link href="/signin">
            <Button variant="secondary" className="w-full sm:w-auto px-8 py-6 text-lg">
              Sign In
            </Button>
          </Link>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-6 mt-12">
          <div className="bg-white rounded-2xl shadow-lg p-8 text-center hover:shadow-xl transition-shadow">
            <div className="text-5xl mb-4">🔐</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Secure</h3>
            <p className="text-gray-600">
              Password hashing with bcrypt and JWT authentication for maximum security
            </p>
          </div>
          <div className="bg-white rounded-2xl shadow-lg p-8 text-center hover:shadow-xl transition-shadow">
            <div className="text-5xl mb-4">⚡</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Fast</h3>
            <p className="text-gray-600">
              Built with Next.js and Express for lightning-fast performance
            </p>
          </div>
          <div className="bg-white rounded-2xl shadow-lg p-8 text-center hover:shadow-xl transition-shadow">
            <div className="text-5xl mb-4">✨</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Modern</h3>
            <p className="text-gray-600">
              TypeScript, Prisma ORM, and modern UI components for the best developer experience
            </p>
          </div>
        </div>

        {/* Tech Stack */}
        <div className="mt-16 bg-white rounded-2xl shadow-lg p-8">
          <h2 className="text-2xl font-bold text-center text-gray-900 mb-6">Tech Stack</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div className="p-4">
              <div className="text-3xl mb-2">⚛️</div>
              <p className="text-gray-700 font-semibold">Next.js</p>
            </div>
            <div className="p-4">
              <div className="text-3xl mb-2">🟢</div>
              <p className="text-gray-700 font-semibold">Node.js</p>
            </div>
            <div className="p-4">
              <div className="text-3xl mb-2">🐘</div>
              <p className="text-gray-700 font-semibold">PostgreSQL</p>
            </div>
            <div className="p-4">
              <div className="text-3xl mb-2">🔷</div>
              <p className="text-gray-700 font-semibold">TypeScript</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
