import React, { useState } from 'react';
import { Home, User, CreditCard, Users, FileText, BarChart3, LogOut, Menu, X, Globe } from 'lucide-react';

/**
 * --------------------------------------------------------------------------------
 * 1. MOCK HOOKS AND UTILITIES (Simulating useAuthStore and useToast)
 * --------------------------------------------------------------------------------
 */

// Mock User ID
const MOCK_USER_ID = "user-1234567890abcdef";

// Mock toast utility for demonstration purposes (replaces useToast hook)
const useMockToast = () => ({
    success: (msg) => console.log("TOAST SUCCESS:", msg),
    error: (msg) => console.log("TOAST ERROR:", msg),
});

/**
 * Mock Logout function from useAuthStore
 * Simulates clearing session and redirecting.
 */
const useMockAuth = () => {
    const toast = useMockToast();

    const mockLogout = () => {
        // In a real app, this would call await useAuthStore.getState().logout()
        toast.success("Logged out successfully.");
        // Simulated redirect: window.location.href = '/login';
        console.log("LOGOUT: User session cleared.");
    };
    
    return { mockLogout, MOCK_USER_ID };
};

/**
 * --------------------------------------------------------------------------------
 * 2. DEFAULT PAGE CONTENT
 * --------------------------------------------------------------------------------
 */

// Placeholder for the default content when the dashboard first loads
const DefaultWelcomeContent = () => (
    <div className="p-8 md:p-12 h-full flex flex-col items-center justify-center bg-gray-800 rounded-xl shadow-2xl">
        <Globe className="w-16 h-16 text-indigo-400 mb-6 animate-pulse" />
        <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-4 tracking-tight">
            Welcome to WarpInsight
        </h1>
        <p className="text-lg md:text-xl text-gray-400 max-w-2xl text-center">
            Your dashboard is ready. Use the navigation panel on the left to manage your profile, team, and analysis resources.
        </p>
        <p className="mt-6 text-sm text-gray-500">
            Current View: Home (No Specific Page Selected)
        </p>
    </div>
);


/**
 * --------------------------------------------------------------------------------
 * 3. LAYOUT COMPONENT (The reusable structure)
 * --------------------------------------------------------------------------------
 */

// Define the Sidebar navigation items
const NAV_ITEMS = [
    { name: 'Profile', path: 'profile', icon: User },
    { name: 'Subscription', path: 'subscription', icon: CreditCard },
    { name: 'Team', path: 'team', icon: Users },
    { name: 'Files', path: 'files', icon: FileText },
    { name: 'Data', path: 'data', icon: BarChart3 },
    { name: 'Report', path: 'report', icon: Home }, // Using Home as a temporary icon
];

/**
 * Reusable Layout Component: Provides Header, Sidebar, and Content Wrapper.
 * This component is exported as the main Layout structure.
 * * @param {object} props - Component props.
 * @param {React.ReactNode} props.children - The specific page content to display.
 * @param {string} props.activeView - Currently active view path for highlighting.
 * @param {(path: string) => void} props.setActiveView - Function to switch views.
 */
export default function Layout({ children, activeView, setActiveView }) {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const { mockLogout, MOCK_USER_ID } = useMockAuth();

    const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);
    const closeSidebar = () => setIsSidebarOpen(false);

    // Navigation Item Renderer
    const NavItem = ({ name, path, icon: Icon }) => {
        const isActive = activeView === path;
        return (
            <button
                onClick={() => {
                    setActiveView(path);
                    closeSidebar(); // Close sidebar on mobile after clicking
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`
                    flex items-center w-full p-3 rounded-xl transition-all duration-200
                    font-medium text-left focus:outline-none focus:ring-2 focus:ring-indigo-500
                    ${isActive
                        ? 'bg-indigo-700 text-white shadow-lg'
                        : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                    }
                `}
            >
                <Icon className="w-5 h-5 mr-3" />
                <span className="truncate">{name}</span>
            </button>
        );
    };

    // ---------------------- HEADER ----------------------
    const Header = () => (
        <header className="fixed top-0 left-0 right-0 h-16 bg-gray-900 border-b border-gray-700 z-30 shadow-lg">
            <div className="max-w-full mx-auto h-full flex items-center justify-between px-4 md:px-8">
                {/* Logo / App Title */}
                <div className="flex items-center">
                    <button
                        className="md:hidden p-2 mr-3 text-gray-300 hover:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors"
                        onClick={toggleSidebar}
                        aria-label="Toggle navigation menu"
                    >
                        {isSidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                    </button>
                    <h1 className="text-xl sm:text-2xl font-extrabold text-indigo-400 tracking-wider">
                        WarpInsight Dashboard
                    </h1>
                </div>

                {/* User Info (Right Justified) */}
                <div className="flex items-center">
                    <span className="text-sm font-medium text-gray-400 truncate max-w-[150px] sm:max-w-none">
                        User ID: {MOCK_USER_ID}
                    </span>
                </div>
            </div>
        </header>
    );

    // ---------------------- SIDEBAR / NAVIGATION ----------------------
    const Sidebar = () => (
        <>
            {/* Overlay for mobile view */}
            {isSidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-20 md:hidden"
                    onClick={closeSidebar}
                    aria-hidden="true"
                />
            )}

            {/* Sidebar Content */}
            <nav
                className={`
                    fixed top-0 left-0 w-64 h-full bg-gray-800 pt-16
                    flex flex-col p-4 shadow-2xl transition-transform duration-300 ease-in-out z-30
                    md:translate-x-0 md:static md:h-auto md:w-64 md:flex-shrink-0
                    ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
                `}
                aria-label="Main Navigation"
            >
                {/* Navigation Links */}
                <div className="flex-grow space-y-2">
                    {/* Home/Dashboard Link */}
                    <NavItem name="Dashboard Home" path="home" icon={Home} />
                    <div className="h-px bg-gray-700 my-2" />
                    
                    {NAV_ITEMS.map(item => (
                        <NavItem key={item.path} {...item} />
                    ))}
                </div>

                {/* Logout Button (Bottom) */}
                <div className="mt-auto pt-4 border-t border-gray-700">
                    <button
                        onClick={mockLogout}
                        className="flex items-center w-full p-3 rounded-xl transition-all duration-200 text-red-400 hover:bg-red-900/40 hover:text-red-300 font-medium focus:outline-none focus:ring-2 focus:ring-red-500"
                    >
                        <LogOut className="w-5 h-5 mr-3" />
                        <span className="truncate">Logout</span>
                    </button>
                </div>
            </nav>
        </>
    );

    // ---------------------- MAIN CONTENT AREA ----------------------
    const MainContent = ({ children }) => (
        <main
            id="main-content"
            className="flex-grow p-4 md:p-8 bg-gray-900 overflow-y-auto"
            tabIndex={-1} // Makes it focusable for accessibility when content changes
        >
            <div className="min-h-full">
                {/* Renders the specific page content or the welcome message */}
                {children || <DefaultWelcomeContent />}
            </div>
        </main>
    );


    // --- Layout Structure ---
    return (
        <div className="min-h-screen bg-gray-900 text-white font-inter flex flex-col">
            <Header />
            
            {/* Content Wrapper below the fixed header */}
            <div className="flex flex-1 pt-16">
                <Sidebar />
                <MainContent children={children} />
            </div>
        </div>
    );
}