import React, { useState } from 'react';
import { SparklesIcon } from './icons';

interface LoginPageProps {
    onLogin: (email: string, password: string) => Promise<void>;
    error: string | null;
    isLoading: boolean;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLogin, error, isLoading }) => {
    const [email, setEmail] = useState('asim.mehdi@10pearls.com');
    const [password, setPassword] = useState('password123');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onLogin(email, password);
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-slate-50">
            <div className="w-full max-w-md p-8 space-y-8 bg-white rounded-2xl shadow-lg border border-slate-200">
                <div className="text-center">
                    <div className="inline-flex items-center justify-center">
                        <SparklesIcon className="w-10 h-10 text-indigo-600" />
                        <h1 className="text-4xl font-bold text-slate-900 ml-2">Story.AI</h1>
                    </div>
                    <p className="mt-2 text-slate-500">Sign in to access your user story library</p>
                </div>
                <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
                    <div className="rounded-md shadow-sm -space-y-px">
                        <div>
                            <label htmlFor="email-address" className="sr-only">Email address</label>
                            <input
                                id="email-address"
                                name="email"
                                type="email"
                                autoComplete="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="appearance-none rounded-none relative block w-full px-3 py-3 border border-slate-300 bg-white placeholder-slate-400 text-slate-900 rounded-t-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                                placeholder="Email address"
                            />
                        </div>
                        <div>
                            <label htmlFor="password" className="sr-only">Password</label>
                            <input
                                id="password"
                                name="password"
                                type="password"
                                autoComplete="current-password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="appearance-none rounded-none relative block w-full px-3 py-3 border border-slate-300 bg-white placeholder-slate-400 text-slate-900 rounded-b-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                                placeholder="Password"
                            />
                        </div>
                    </div>

                    {error && (
                        <p className="text-sm text-red-500 text-center">{error}</p>
                    )}

                    <div>
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-400"
                        >
                            {isLoading ? 'Signing in...' : 'Sign in'}
                        </button>
                    </div>
                     <div className="text-center text-xs text-slate-500 pt-4">
                        <p>First time? Create the admin user in your Supabase Dashboard.</p>
                        <p className="font-medium">See setup instructions.</p>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default LoginPage;