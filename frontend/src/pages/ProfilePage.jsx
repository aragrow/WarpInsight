
// Importing icons needed for the Quick Links section and profile details
import { User, Briefcase, FileText, BarChart2, LogOut, Lock, Mail, Phone, Settings, AlertTriangle } from 'lucide-react';

import '../../styles/welcome.css';
import '../../styles/profilepage.css';

// Helper component for quick navigation links (reused from template)
const QuickLink = ({ icon: Icon, label, view, setActiveView }) => (
  <button
    onClick={() => setActiveView(view)}
    className="quick-link-button"
  >
    <Icon className="w-5 h-5 mr-3 mt-3 mb-3 text-indigo-400 text-lg" />
    {label}
  </button>
);

/**
 * Renders the user's Profile Page, allowing navigation via the quick links.
 */
export default function ProfilePage({ setActiveView, handleLogout }) {
    // Mock user details for display
    const mockUser = {
        name: "David Arago",
        email: "david.arago@example.com",
        phone: "+1 (555) 123-4567",
        lastLogin: "2025-10-07 10:30 AM UTC",
        twoFactorEnabled: true,
    };

    return (
        <div className="profile-root">
            {/* Main Content Area */}
            <main id="main-content">
                <section className="main-section" role="main" aria-labelledby="profile-heading">
                    
                    {/* Left Column: Quick Links (Navigation) */}
                    <div className="nav">
                        <h2 id="profile-heading" className="headline">Profile</h2>
                        {/* Links use the setActiveView prop */}
                        <div className="lg:col-span-1 space-y-4 bg-gray-800 p-6 rounded-2xl shadow-xl border border-indigo-700/50 h-full inset-y-0 flex-col space-y-2 flex-grow">
                            {/* Reusing links from the Dashboard template for navigation consistency */}
                            <QuickLink icon={User} label="Profile" view="profile" setActiveView={setActiveView} />
                            <QuickLink icon={Briefcase} label="Teams" view="team" setActiveView={setActiveView} />
                            <QuickLink icon={FileText} label="Files" view="files" setActiveView={setActiveView} />
                            <QuickLink icon={BarChart2} label="Data" view="data" setActiveView={setActiveView} />
                            <QuickLink icon={BarChart2} label="Reports" view="report" setActiveView={setActiveView} />
                            <div className="log-out-button-container">
                                {/* Log out uses the handleLogout prop */}
                                <button
                                    onClick={handleLogout}
                                    className="flex items-center w-full p-3 rounded-lg text-red-400 hover:bg-red-900/40 transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-red-500"
                                >
                                    <LogOut className="w-5 h-5 mr-3" />
                                    <span className="nav-link">Log out</span>
                                </button>
                            </div>
                        </div>
                    </div>
                    
                    {/* Right Column: Profile Details */}
                    <div className="content">
                        <div className="p-8 profile-container">
                            {/* Two-Column Layout for Profile Content */}
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                
                                {/* Personal Information (Col 1 & 2) */}
                                <div className="lg:col-span-2 space-y-8">
                                    <section className="profile-section">
                                        <h2 className="text-2xl font-bold text-white mb-4 flex items-center"><User className="w-6 h-6 mr-3 text-indigo-400"/> Personal Information</h2>
                                        <div className="space-y-4">
                                            <DetailCard icon={Mail} label="Email Address" value={mockUser.email} editable={true} />
                                            <DetailCard icon={Phone} label="Phone Number" value={mockUser.phone} editable={true} />
                                            <DetailCard icon={Lock} label="Last Login" value={mockUser.lastLogin} editable={false} />
                                        </div>
                                        <button className="mt-6 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-4 rounded-lg transition duration-150 shadow-lg">
                                            Update Profile
                                        </button>
                                    </section>

                                    <section className="profile-section">
                                        <h2 className="text-2xl font-bold text-white mb-4 flex items-center"><Settings className="w-6 h-6 mr-3 text-indigo-400"/> Account Settings</h2>
                                        <div className="space-y-4">
                                            <SettingToggle label="Enable Two-Factor Authentication" isEnabled={mockUser.twoFactorEnabled} />
                                            <SettingToggle label="Receive Email Notifications" isEnabled={true} />
                                        </div>
                                    </section>
                                </div>

                                {/* Security Status (Col 3 - Aside) */}
                                <div className="lg:col-span-1">
                                    <section className="profile-section p-6 bg-gray-700 border-l-4 border-yellow-500 rounded-lg shadow-xl">
                                        <h2 className="text-xl font-bold text-yellow-300 mb-4 flex items-center"><AlertTriangle className="w-5 h-5 mr-2"/> Security Checklist</h2>
                                        <ul className="text-gray-300 space-y-3">
                                            <SecurityCheck status={true} label="Strong Password Set" />
                                            <SecurityCheck status={mockUser.twoFactorEnabled} label="2FA Enabled" />
                                            <SecurityCheck status={false} label="Session Review Pending" />
                                        </ul>
                                        <button className="mt-4 text-sm text-yellow-400 hover:text-yellow-300 transition duration-150">
                                            Review Active Sessions
                                        </button>
                                    </section>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            {/* Footer */}
            <footer className="welcome-footer" role="contentinfo">
                <p>&copy; {new Date().getFullYear()} ARAGROW,LLC. All rights reserved.</p>
            </footer>
        </div>
    );
};

// --- Helper Components for Profile Details ---

const DetailCard = ({ icon: Icon, label, value, editable }) => (
    <div className="flex justify-between items-center p-4 bg-gray-700/50 rounded-lg shadow-inner">
        <div className="flex items-center">
            <Icon className="w-5 h-5 mr-3 text-indigo-300" />
            <div>
                <p className="text-sm text-gray-400">{label}</p>
                <p className="text-lg font-mono text-white">{value}</p>
            </div>
        </div>
        {editable && (
            <button className="text-sm text-indigo-400 hover:text-indigo-300 transition duration-150">
                Edit
            </button>
        )}
    </div>
);

const SettingToggle = ({ label, isEnabled }) => (
    <div className="flex justify-between items-center p-4 bg-gray-700/50 rounded-lg shadow-inner">
        <span className="text-lg text-white">{label}</span>
        <div className={`w-12 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-200 ${isEnabled ? 'bg-green-500' : 'bg-gray-500'}`}>
            <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${isEnabled ? 'translate-x-6' : 'translate-x-0'}`}></div>
        </div>
    </div>
);

const SecurityCheck = ({ status, label }) => (
    <li className="flex items-center">
        {status ? (
            <Lock className="w-4 h-4 mr-2 text-green-400" />
        ) : (
            <AlertTriangle className="w-4 h-4 mr-2 text-red-400" />
        )}
        <span className={status ? 'text-gray-200' : 'text-red-300'}>
            {label}
        </span>
    </li>
);
