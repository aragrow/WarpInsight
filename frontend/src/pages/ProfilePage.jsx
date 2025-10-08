import React from 'react';
import { User } from 'lucide-react';

/**
 * Page Component: Profile
 * This component contains the unique content for the Profile view.
 * It will be injected as 'children' into the Layout component by the router.
 */
export default function ProfilePage() {
    return (
        <div className="p-6 md:p-8 bg-gray-800 rounded-xl shadow-xl space-y-8">
            <h1 className="text-3xl font-bold text-indigo-300 border-b border-gray-700 pb-3 flex items-center">
                <User className="w-7 h-7 mr-3 p-1 bg-indigo-600/20 rounded-full text-indigo-300" />
                Account & Profile Settings
            </h1>
            
            <section className="space-y-4">
                <h2 className="text-xl font-semibold text-white">Basic Information</h2>
                <div className="bg-gray-700 p-5 rounded-lg border border-gray-600 space-y-4">
                    <div className="flex flex-col md:flex-row md:space-x-8 space-y-4 md:space-y-0">
                        <div className="w-full">
                            <label htmlFor="username" className="block text-sm font-medium text-gray-400 mb-1">Username</label>
                            <input
                                id="username"
                                type="text"
                                defaultValue="User-1234567890abcdef"
                                readOnly
                                className="w-full p-3 rounded-lg bg-gray-600 text-gray-200 border border-gray-500 focus:ring-indigo-500 focus:border-indigo-500 transition duration-150"
                            />
                        </div>
                        <div className="w-full">
                            <label htmlFor="email" className="block text-sm font-medium text-gray-400 mb-1">Email Address</label>
                            <input
                                id="email"
                                type="email"
                                defaultValue="user.session@warpinsight.com"
                                className="w-full p-3 rounded-lg bg-gray-600 text-gray-200 border border-gray-500 focus:ring-indigo-500 focus:border-indigo-500 transition duration-150"
                            />
                        </div>
                    </div>
                    <button
                        className="w-full md:w-auto px-6 py-2 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 transition duration-200 shadow-md hover:shadow-lg transform hover:scale-[1.01]"
                        onClick={() => console.log('Saved Basic Info')}
                    >
                        Save Changes
                    </button>
                </div>
            </section>

            <section className="space-y-4">
                <h2 className="text-xl font-semibold text-white">Security & Authentication</h2>
                <div className="bg-gray-700 p-5 rounded-lg border border-gray-600 space-y-4">
                    <div className="flex justify-between items-center p-3 bg-gray-800 rounded-lg">
                        <span className="text-gray-300 font-medium">Two-Factor Authentication (2FA)</span>
                        <div className="flex items-center space-x-3">
                            <span className="text-green-400 font-bold">ACTIVE</span>
                            <button className="text-sm text-red-400 hover:text-red-300 transition-colors">Disable</button>
                        </div>
                    </div>
                    
                    <button
                        className="w-full md:w-auto px-6 py-2 bg-gray-600 text-gray-200 font-semibold rounded-xl hover:bg-gray-500 transition duration-200 shadow-md hover:shadow-lg transform hover:scale-[1.01]"
                        onClick={() => console.log('Change Password Modal Open')}
                    >
                        Change Password
                    </button>
                </div>
            </section>
        </div>
    );
}
