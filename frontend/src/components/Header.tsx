import { useState, useRef, useEffect, type SyntheticEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import {
  Search,
  ShoppingBag,
  LogIn,
  SlidersHorizontal,
  X,
  User as UserIcon,
  Clock,
  LogOut,
  ChevronDown,
  LayoutDashboard,
  Loader2,
} from 'lucide-react';

import { useUserStore } from '../stores/userStore';
import { useAuthStore } from '../stores/authStore';
import { useToastStore } from '../stores/toastStore';
import { useCartStore } from '../stores/cartStore';

function Header() {
  const navigate = useNavigate();

  // Local state
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Refs
  const searchInputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // User Store
  const user = useUserStore((state) => state.user);
  const initialized = useUserStore((state) => state.initialized);
  const clearUser = useUserStore((state) => state.clearUser);

  // User Roles
  const isAdmin = user?.role === 'admin';
  const isCustomer = user?.role === 'customer';

  // Authentication Store
  const isAuthenticated = useAuthStore(
    (state) => state.isAuthenticated
  );

  const logoutAction = useAuthStore(
    (state) => state.logout
  );

  // Toast Store
  const showToast = useToastStore(
    (state) => state.showToast
  );

  // Cart Store - centralized cart state selector (supports guest & authenticated carts)
  const cart = useCartStore((state) => state.cart);
  const cartLoading = useCartStore((state) => state.loading);

  // Cart Count
  const rawCartCount = Number(cart?.total_items ?? 0);
  const cartCount =
    rawCartCount > 99 ? '99+' : rawCartCount;

  // Focus search input
  useEffect(() => {
    if (isSearchOpen) {
      searchInputRef.current?.focus();
    }
  }, [isSearchOpen]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      document.removeEventListener(
        'mousedown',
        handleClickOutside
      );
    };
  }, []);

  // Close dropdown and search on Escape
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsDropdownOpen(false);
        setIsSearchOpen(false);
      }
    };

    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);


  // Search
  const handleSearchSubmit = (
    e: SyntheticEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    const query = searchQuery.trim();

    if (!query) return;

    // Navigate to products page with the search query parameter
    navigate(`/products?search=${encodeURIComponent(query)}`);

    // Close the search bar input and clear it if desired
    setIsSearchOpen(false);
  };

  // Logout (delegates cleaning auth and restoring guest cart to useAuthStore, prevents duplicate resets and manages loading state)
  const handleLogout = async () => {
    if (isLoggingOut) return;

    setIsLoggingOut(true);

    try {
      await logoutAction();
      clearUser();
      setIsDropdownOpen(false);
      showToast('Successfully signed out', 'success');
      navigate('/');
    } catch (error) {
      console.error('Logout failed:', error);
      clearUser();
      setIsDropdownOpen(false);
      showToast(
        'Signed out locally due to network issue',
        'warning'
      );
      navigate('/');
    } finally {
      setIsLoggingOut(false);
    }
  };

  // Get First Name
  const getFirstName = (name: string) => {
    return name.trim().split(/\s+/)[0] || 'Account';
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-xl border-b border-slate-200/70">

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <div className="h-18 flex items-center justify-between gap-4">

          {/* LOGO */}
          <Link
            to={isAdmin ? '/dashboard' : '/'}
            className="shrink-0 text-brand-logo tracking-tight hover:opacity-75 transition-opacity"
          >
            Belo<span className="text-slate-400">.fur</span>
          </Link>

          {/* RIGHT ACTIONS */}
          <div className="flex items-center gap-2 sm:gap-3">

            {/* SEARCH */}
            <div className="flex items-center relative">

              <form
                onSubmit={handleSearchSubmit}
                className={`flex items-center overflow-hidden transition-all duration-300 ease-out bg-slate-50 border border-slate-200 rounded-xl ${isSearchOpen
                    ? 'w-45 sm:w-72 opacity-100 px-3 py-2'
                    : 'w-0 opacity-0 px-0 pointer-events-none border-transparent'
                  }`}
              >
                <Search className="w-4 h-4 text-slate-400 shrink-0 mr-2" />

                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search collection..."
                  className="w-full bg-transparent text-xs text-slate-800 placeholder:text-slate-400 outline-none"
                />

                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="text-slate-400 hover:text-slate-900"
                    aria-label="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </form>

              {!isSearchOpen ? (
                <button
                  type="button"
                  onClick={() => setIsSearchOpen(true)}
                  className="w-10 h-10 flex items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100 hover:text-slate-950 transition-colors"
                  aria-label="Open search"
                >
                  <Search className="w-4.75 h-4.75" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setIsSearchOpen(false);
                    setSearchQuery('');
                  }}
                  className="w-10 h-10 flex items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100 transition-colors"
                  aria-label="Close search"
                >
                  <X className="w-5 h-5" />
                </button>
              )}

            </div>

            {/* NAVIGATION */}
            <div
              className={`flex items-center gap-2 sm:gap-3 ${isSearchOpen ? 'hidden sm:flex' : 'flex'
                }`}
            >

              {/* CART - Hidden for Admins */}
              {!isAdmin && (
                <Link
                  to="/cart"
                  className="relative w-10 h-10 flex items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100 hover:text-slate-950 transition-colors"
                  aria-label={`Shopping bag, ${rawCartCount} items`}
                >
                  {cartLoading && !cart ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <ShoppingBag className="w-4.75 h-4.75" />
                  )}

                  {rawCartCount > 0 && (
                    <span className="absolute top-1 right-1 min-w-4 h-4 px-1 rounded-full bg-slate-950 text-white text-[9px] font-bold flex items-center justify-center">
                      {cartCount}
                    </span>
                  )}
                </Link>
              )}

              {/* AUTHENTICATION */}
              {!initialized ? (

                <div className="w-10 h-10 flex items-center justify-center">
                  <div className="w-7 h-7 rounded-full bg-slate-100 animate-pulse" />
                </div>

              ) : isAuthenticated && user ? (

                /* AUTHENTICATED USER */
                <div className="relative" ref={dropdownRef}>

                  <button
                    type="button"
                    onClick={() =>
                      setIsDropdownOpen((prev) => !prev)
                    }
                    className={`flex items-center gap-2 px-3 py-2 bg-transparent transition-all focus:outline-none relative group ${isDropdownOpen
                        ? 'text-slate-950'
                        : 'text-slate-700 hover:text-slate-950'
                      }`}
                    aria-expanded={isDropdownOpen}
                    aria-label="Open account menu"
                  >
                    <div className="relative flex items-center justify-center shrink-0">
                      <UserIcon className="w-5 h-5" />
                    </div>

                    <span className="hidden sm:block text-sm font-semibold leading-none max-w-27.5 truncate">
                      {getFirstName(user.name)}
                    </span>

                    <ChevronDown
                      className={`hidden sm:block w-4 h-4 transition-transform duration-200 shrink-0 ${isDropdownOpen ? 'rotate-180' : ''
                        }`}
                    />

                    <span
                      className={`absolute bottom-0 left-2 right-2 h-0.5 bg-slate-950 transition-all duration-200 ${isDropdownOpen
                          ? 'opacity-100 scale-x-100'
                          : 'opacity-0 scale-x-75 group-hover:opacity-100 group-hover:scale-x-100'
                        }`}
                    />
                  </button>

                  {/* ACCOUNT DROPDOWN */}
                  {isDropdownOpen && (

                    <div className="absolute right-0 top-full mt-2 w-64 bg-white border border-slate-200 rounded-2xl shadow-xl shadow-slate-950/5 z-50 animate-in fade-in slide-in-from-top-2 duration-200">

                      {/* USER DETAILS */}
                      <div className="p-4 border-b border-slate-100">

                        <div className="flex items-center gap-3">

                          <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0 border border-slate-200">
                            <UserIcon className="w-5 h-5" />
                          </div>

                          <div className="min-w-0">

                            <p className="text-sm font-semibold text-slate-900 truncate">
                              {user.name}
                            </p>

                            <p className="text-xs text-slate-400 truncate mt-0.5">
                              {user.email}
                            </p>

                          </div>

                        </div>

                      </div>

                      {/* MENU LINKS */}
                      <div className="p-2">

                        <Link
                          to="/account"
                          onClick={() => setIsDropdownOpen(false)}
                          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-600 hover:bg-slate-50 hover:text-slate-950 transition-colors"
                        >
                          <UserIcon className="w-4 h-4 text-slate-400" />
                          <span className="text-xs font-medium">
                            My Profile
                          </span>
                        </Link>

                        {/* CUSTOMER ORDER HISTORY */}
                        {isCustomer && (
                          <Link
                            to="/account/history"
                            onClick={() => setIsDropdownOpen(false)}
                            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-600 hover:bg-slate-50 hover:text-slate-950 transition-colors"
                          >
                            <Clock className="w-4 h-4 text-slate-400" />
                            <span className="text-xs font-medium">
                              Order History
                            </span>
                          </Link>
                        )}

                        {/* ADMIN DASHBOARD */}
                        {isAdmin && (
                          <Link
                            to="/dashboard"
                            onClick={() => setIsDropdownOpen(false)}
                            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-600 hover:bg-slate-50 hover:text-slate-950 transition-colors"
                          >
                            <LayoutDashboard className="w-4 h-4 text-slate-400" />
                            <span className="text-xs font-medium">
                              Admin Dashboard
                            </span>
                          </Link>
                        )}

                      </div>

                      {/* SIGN OUT */}
                      <div className="p-2 border-t border-slate-100">

                        <button
                          type="button"
                          onClick={handleLogout}
                          disabled={isLoggingOut}
                          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-rose-600 hover:bg-rose-50 transition-colors text-left disabled:opacity-50"
                        >
                          {isLoggingOut ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <LogOut className="w-4 h-4" />
                          )}

                          <span className="text-xs font-semibold">
                            {isLoggingOut ? 'Signing out...' : 'Sign Out'}
                          </span>
                        </button>

                      </div>

                    </div>
                  )}

                </div>

              ) : (

                /* GUEST SIGN-IN */
                <div className="relative group flex items-center">

                  <Link
                    to="/login"
                    className="w-10 h-10 flex items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100 hover:text-slate-950 transition-colors"
                    aria-label="Sign in"
                  >
                    <LogIn className="w-4.75 h-4.75" />
                  </Link>

                  <div className="absolute top-full right-0 mt-1.5 px-2.5 py-1 bg-slate-950 text-white text-[10px] font-medium rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50 shadow-md">
                    Sign In
                  </div>

                </div>
              )}

              {/* MOBILE MENU */}
              <button
                type="button"
                className="w-10 h-10 flex items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100 transition-colors lg:hidden"
                aria-label="Open menu"
              >
                <SlidersHorizontal className="w-4.75 h-4.75" />
              </button>

            </div>

          </div>

        </div>

      </div>

    </header>
  );
}

export default Header;