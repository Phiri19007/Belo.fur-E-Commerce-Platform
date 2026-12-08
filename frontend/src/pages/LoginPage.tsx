
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

import { useToastStore } from '../stores/toastStore';

import AuthFormPanel from '../components/AuthFormPanel';
import ForgotPasswordModal from '../components/ForgotPasswordModal';

function LoginPage() {
    const showToast = useToastStore((state) => state.showToast);

    const [isForgotOpen, setIsForgotOpen] = useState(false);

    // Show global toast notification
    const triggerToast = (message: string) => {
        showToast(message, 'success');
    };

    // Handle successful authentication
    // ProtectedRoute handles navigation based on user role
    const handleAuthSuccess = () => {
        showToast('Login successful! Welcome back.', 'success');
    };

    return (
        <div className="bg-[#F8FAFC] text-slate-800 min-h-screen flex flex-col justify-between">

            {/* Minimalist Auth Header */}
            <header className="bg-white/95 backdrop-blur-md border-b border-slate-100 sticky top-0 z-30">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">

                    <Link
                        to="/"
                        className="text-brand-logo hover:opacity-80 transition-opacity"
                    >
                        Belo<span className="text-slate-400">.fur</span>
                    </Link>

                    <Link
                        to="/"
                        className="inline-flex items-center space-x-2 text-xs font-semibold text-slate-600 hover:text-slate-950 transition-colors"
                    >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>Back to shopping</span>
                    </Link>

                </div>
            </header>

            {/* Main Split Card */}
            <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 flex items-center justify-center">

                <div className="w-full bg-white rounded-2xl border border-slate-200/80 overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-155">

                    {/* Left Column: Editorial Photography */}
                    <div className="lg:col-span-6 relative hidden lg:block bg-slate-900 overflow-hidden">

                        <img
                            src="https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&q=80&w=1200"
                            alt="Warm minimalist living room featuring handcrafted furniture"
                            className="object-cover w-full h-full transform scale-[1.02] hover:scale-100 transition-transform duration-1000 ease-out opacity-90"
                        />

                        <div className="absolute inset-0 bg-linear-to-t from-slate-950/80 via-slate-950/15 to-transparent p-12 flex flex-col justify-end text-white">

                            <p className="text-banner-title text-white">
                                "Make room for better living."
                            </p>

                            <p className="text-eyebrow mt-3 text-slate-300">
                                Aaram Kedara Collection — 2026
                            </p>

                        </div>
                    </div>

                    {/* Right Column: Authentication Form */}
                    <AuthFormPanel
                        onNotify={triggerToast}
                        onOpenForgotModal={() => setIsForgotOpen(true)}
                        onAuthSuccess={handleAuthSuccess}
                    />

                </div>
            </main>

            {/* Password Reset Modal */}
            <ForgotPasswordModal
                isOpen={isForgotOpen}
                onClose={() => setIsForgotOpen(false)}
                onSubmitEmail={(email) => {
                    showToast(
                        `Password reset link sent to ${email}`,
                        'success'
                    );
                }}
                onError={(message) => {
                    showToast(message, 'error');
                }}
            />

            {/* Minimalist Auth Footer */}
            <footer className="bg-white border-t border-slate-100 py-6 text-xs text-slate-500">

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">

                    <div className="flex items-center space-x-6">
                        <Link to="/support" className="text-footer-link">
                            Help & Customer Support
                        </Link>

                        <Link to="/privacy" className="text-footer-link">
                            Privacy Policy
                        </Link>

                        <Link to="/terms" className="text-footer-link">
                            Terms of Service
                        </Link>
                    </div>

                    <div className="text-[11px] text-slate-400">
                        © Belo.fur 2026. All rights reserved.
                    </div>

                </div>
            </footer>

        </div>
    );
}

export default LoginPage;
