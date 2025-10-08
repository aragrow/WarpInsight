// src/pages/DashboardHomePage.jsx

import { Link } from 'react-router-dom';
// Importing icons needed for the Quick Links section
import { User, Briefcase, FileText, BarChart2, LogOut } from 'lucide-react';
// Assuming '../../styles/dashboard.css' is present in your project
import '../../styles/welcome.css';
import '../../styles/dashboard.css';

// Helper component for quick navigation links
const QuickLink = ({ icon: Icon, label, view, setActiveView }) => (
  <button
    onClick={() => setActiveView(view)}
    className="quick-link-button"
  >
    <Icon className="w-5 h-5 mr-3 mt-3 mb-3 text-indigo-400 text-lg" />
    {label}
  </button>
);

// DashboardHomePage component now correctly accepts props for navigation handlers.
export default function DashboardHomePage({ setActiveView, handleLogout }) {
  // Note: The incomplete Sidebar function definition was removed to fix the scope error.
  
  return (
    <div className="welcome-root">
      {/* Main Content */}
      <main id="main-content">
        {/* Hero Section */}
        <section className="main-section" role="banner" aria-labelledby="main-section">
          <div className="nav">
            <h2 id="headline" className="headline">Dashboard</h2>
            {/* Links use the setActiveView prop */}
            <div className="lg:col-span-1 space-y-4 bg-gray-800 p-6 rounded-2xl shadow-xl border border-indigo-700/50 h-full inset-y-0 flex-col space-y-2 flex-grow">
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
          <div className="content">
            <div className="p-8">
                <h1 className="text-2xl font-extrabold text-indigo-400 mb-6">
                  Welcome to Secured Dashboard
                  <span className="identification"><User/>  David Arago</span>
                </h1>
                
                {/* Two-column grid layout for Dashboard content: Quick Links on the left, Cards on the right */}
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                    {/* Main Dashboard Content Column (lg:col-span-3) */}
                    <div className="lg:col-span-3 space-y-6">
                        <p className="text-xl text-gray-300 border-l-4 border-indigo-500 pl-4 py-2 bg-gray-800 rounded-lg shadow-md">
                            **Transform your data into a competitive edge.** Gain secure, real-time access to key performance metrics and collaborate effortlessly, all guided by a powerful, built-in **AI Co-pilot** for deeper insights.
                        </p>
                        <div className="grid md:grid-cols-3 gap-6 pt-4">
                            <div className="bg-gray-800 p-6 rounded-xl shadow-xl border border-indigo-700/50">
                                <h3 className="text-xl font-semibold text-white mb-2 flex items-center"><User className="w-5 h-5 mr-2 text-indigo-400"/> Quick Profile Access</h3>
                                <p className="text-gray-400">Manage your account settings, password, and public information instantly.</p>
                            </div>
                            <div className="bg-gray-800 p-6 rounded-xl shadow-xl border border-indigo-700/50">
                                <h3 className="text-xl font-semibold text-white mb-2 flex items-center"><BarChart2 className="w-5 h-5 mr-2 text-indigo-400"/> Real-time Reporting</h3>
                                <p className="text-gray-400">View live data streams and performance metrics on the Reports page.</p>
                            </div>
                            <div className="bg-gray-800 p-6 rounded-xl shadow-xl border border-indigo-700/50">
                                <h3 className="text-xl font-semibold text-white mb-2 flex items-center"><Briefcase className="w-5 h-5 mr-2 text-indigo-400"/> Collaborate</h3>
                                <p className="text-gray-400">Invite and manage your team members to collaborate on files and data sources.</p>
                            </div>
                        </div>
                    </div>
                </div>
              </div>

          </div>
        </section>

        {/* Optional: Additional sections can go here */}
      </main>

      {/* Footer */}
      <footer className="welcome-footer" role="contentinfo">
        <p>&copy; {new Date().getFullYear()} ARAGROW,LLC. All rights reserved.</p>
      </footer>
    </div>
  );
}