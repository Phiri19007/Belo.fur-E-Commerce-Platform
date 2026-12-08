import { lazy, Suspense, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';

import PageSkeleton from './components/PageSkeleton';
import ProtectedRoute from './components/ProtectedRoute';

import NotFoundPage from './pages/NotFoundPage';
import LoginPage from './pages/LoginPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import OrderHistoryPage from './pages/OrderHistoryPage';
import AccountPage from './pages/AccountPage';
import DashboardPage from './pages/DashboardPage';
import ProductsPage from './pages/ProductsPage';

import ToastProvider from './components/ToastProvider';

import { useUserStore } from './stores/userStore';
import { useCartStore } from './stores/cartStore';
import ScrollToTop from './components/ScrollToTop';

const HomePage = lazy(() => import('./pages/HomePage'));

function App() {
    // AUTH STORE
    const initializeUser = useUserStore(
        (state) => state.initializeUser
    );

    const initialized = useUserStore(
        (state) => state.initialized
    );

    const user = useUserStore(
        (state) => state.user
    );

    // CART STORE
    const initializeGuestCart = useCartStore(
        (state) => state.initializeGuestCart
    );

    const mergeGuestCart = useCartStore(
        (state) => state.mergeGuestCart
    );

    // INITIALIZE AUTHENTICATION
    useEffect(() => {
        initializeUser();
    }, [initializeUser]);

    // INITIALIZE CART AFTER AUTHENTICATION
    useEffect(() => {
        if (!initialized) return;

        if (user) {
            // Authenticated user
            // Merge guest cart and load API cart
            mergeGuestCart().catch((error) => {
                console.error(
                    'Cart synchronization failed:',
                    error
                );
            });
        } else {
            // Guest user
            initializeGuestCart();
        }
    }, [
        initialized,
        user,
        initializeGuestCart,
        mergeGuestCart,
    ]);

    // WAIT FOR AUTH INITIALIZATION
    if (!initialized) {
        return (
            <>
                <ToastProvider />
                <PageSkeleton />
            </>
        );
    }

    return (
        <>
            <ToastProvider />
            <ScrollToTop />

            <Suspense fallback={<PageSkeleton />}>

                <Routes>

                    {/* Public routes */}
                    <Route path="/" element={<HomePage />} />
                    <Route path="/products" element={<ProductsPage />} />

                    {/* Public cart - guests and customers */}
                    <Route path="/cart" element={<CartPage />} />

                    {/* Guest-only routes */}
                    <Route element={
                        <ProtectedRoute guestOnly />
                    }>
                        <Route
                            path="/login"
                            element={<LoginPage />}
                        />
                    </Route>

                    {/* Authenticated routes for both admin and customer */}
                    <Route element={
                        <ProtectedRoute allowedRoles={['admin', 'customer']} />
                    }>
                        <Route
                            path="/account"
                            element={<AccountPage />}
                        />
                    </Route>

                    {/* Admin-only routes */}
                    <Route element={
                        <ProtectedRoute allowedRoles={['admin']} />
                    }>
                        <Route
                            path="/dashboard"
                            element={<DashboardPage />}
                        />
                    </Route>

                    {/* Customer-only routes */}
                    <Route element={
                        <ProtectedRoute allowedRoles={['customer']} />
                    }>
                        <Route
                            path="/checkout"
                            element={<CheckoutPage />}
                        />
                        <Route
                            path="/account/history"
                            element={<OrderHistoryPage />}
                        />
                    </Route>

                    {/* 404 */}
                    <Route
                        path="*"
                        element={<NotFoundPage />}
                    />

                </Routes>
            </Suspense>
        </>
    );
}

export default App;