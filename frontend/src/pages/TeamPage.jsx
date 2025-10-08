import React, { useState } from 'react';
import { Mail, Users, Settings, User, Trash2, Crown, Plus, CheckCircle } from 'lucide-react';
import '../../styles/teampage.css'; // Corrected relative path assumption

// --- Mock Data ---
const MOCK_TEAM = {
    name: "Warp Core Team",
    id: "team_alpha_001",
    ownerId: "usr_a1b2c3d4e5f6g7h8",
    memberCount: 4,
    description: "Dedicated to the development and maintenance of the WarpInsight platform.",
    creationDate: "2023-10-26",
    plan: "Enterprise",
};

const MOCK_MEMBERS = [
    { id: 'usr_a1', name: 'Jane Doe', role: 'Owner', email: 'jane@example.com', joined: '2023-10-26' },
    { id: 'usr_b2', name: 'Alex Smith', role: 'Admin', email: 'alex@example.com', joined: '2024-01-15' },
    { id: 'usr_c3', name: 'Mike Johnson', role: 'Editor', email: 'mike@example.com', joined: '2024-03-01' },
    { id: 'usr_d4', name: 'Sarah Lee', role: 'Viewer', email: 'sarah@example.com', joined: '2024-05-10' },
];

// --- Sub Components ---

/** Renders a single team member row. */
const TeamMemberRow = ({ member, isOwner, onRemove }) => {
    return (
        <div className="flex items-center justify-between p-3 border-b border-gray-700 last:border-b-0 hover:bg-gray-700/50 transition duration-150 rounded-lg">
            <div className="flex items-center space-x-4">
                <div className="w-10 h-10 bg-indigo-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
                    {member.name[0]}
                </div>
                <div>
                    <p className="font-semibold text-white flex items-center">
                        {member.name}
                        {member.role === 'Owner' && <Crown className="w-4 h-4 ml-2 text-yellow-400 fill-yellow-400" />}
                    </p>
                    <p className="text-sm text-gray-400">{member.email}</p>
                </div>
            </div>
            <div className="flex items-center space-x-4">
                <span className={`px-3 py-1 text-xs font-medium rounded-full ${
                    member.role === 'Owner' ? 'bg-yellow-900 text-yellow-300' :
                    member.role === 'Admin' ? 'bg-blue-900 text-blue-300' :
                    member.role === 'Editor' ? 'bg-green-900 text-green-300' :
                    'bg-gray-600 text-gray-300'
                }`}>
                    {member.role}
                </span>
                {!isOwner && member.role !== 'Owner' && (
                    <button
                        onClick={() => onRemove(member.id)}
                        className="p-2 text-red-400 hover:text-red-300 hover:bg-gray-700 rounded-full transition duration-150"
                        title="Remove Member"
                    >
                        <Trash2 className="w-5 h-5" />
                    </button>
                )}
            </div>
        </div>
    );
};

// --- Main Component ---

export default function TeamPage({ onStatusUpdate }) {
    const [teamDetails, setTeamDetails] = useState(MOCK_TEAM);
    const [members, setMembers] = useState(MOCK_MEMBERS);
    const [inviteEmail, setInviteEmail] = useState('');
    const [isEditing, setIsEditing] = useState(false);
    
    const currentUserIsOwner = MOCK_MEMBERS.find(m => m.id === MOCK_TEAM.ownerId)?.role === 'Owner';

    const handleSaveDetails = () => {
        // Mock save logic
        setIsEditing(false);
        onStatusUpdate("Team details updated successfully!");
    };

    const handleInvite = (e) => {
        e.preventDefault();
        if (inviteEmail) {
            // Mock invite logic
            onStatusUpdate(`Invitation sent to ${inviteEmail}!`);
            setInviteEmail('');
        }
    };

    const handleRemoveMember = (memberId) => {
        // Mock removal logic
        setMembers(members.filter(m => m.id !== memberId));
        onStatusUpdate(`Member successfully removed.`);
    };

    const handleLeaveTeam = () => {
        // Mock leave team logic
        onStatusUpdate("You have successfully left the team.");
    };

    return (
        <div className="team-container">
            <h1 className="text-3xl font-extrabold text-white mb-6 flex items-center">
                <Users className="w-7 h-7 mr-3 text-indigo-400" />
                Team Dashboard: {teamDetails.name}
            </h1>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* 1. Team Overview & Details (LHS - Single Column) */}
                <div className="lg:col-span-1 flex flex-col space-y-6">
                    <div className="team-section">
                        <h2 className="text-xl font-bold text-indigo-300 mb-4 border-b border-gray-700/50 pb-2 flex items-center">
                            <Users className="w-5 h-5 mr-2" /> Team Summary
                        </h2>
                        
                        <div className="space-y-3 text-gray-300">
                            <p className="flex justify-between">
                                <span className="font-semibold text-gray-400">Team ID:</span>
                                <span className="font-mono text-sm">{teamDetails.id}</span>
                            </p>
                            <p className="flex justify-between">
                                <span className="font-semibold text-gray-400">Owner:</span>
                                <span>{MOCK_MEMBERS.find(m => m.id === teamDetails.ownerId)?.name || 'N/A'}</span>
                            </p>
                            <p className="flex justify-between">
                                <span className="font-semibold text-gray-400">Members:</span>
                                <span>{members.length} / 10</span>
                            </p>
                            <p className="flex justify-between">
                                <span className="font-semibold text-gray-400">Plan:</span>
                                <span className="bg-green-700/50 px-2 py-0.5 rounded-full text-green-300 text-xs font-mono">{teamDetails.plan}</span>
                            </p>
                        </div>
                    </div>
                    
                    {/* Team Settings / Actions */}
                    <div className="team-section">
                        <h2 className="text-xl font-bold text-indigo-300 mb-4 border-b border-gray-700/50 pb-2 flex items-center">
                            <Settings className="w-5 h-5 mr-2" /> Team Settings
                        </h2>

                        <div className="space-y-4">
                            <label className="block text-gray-400 font-medium">Team Name</label>
                            <input
                                type="text"
                                value={teamDetails.name}
                                onChange={(e) => setTeamDetails({...teamDetails, name: e.target.value})}
                                disabled={!isEditing}
                                className="w-full p-3 bg-gray-700/70 border border-gray-600 rounded-lg focus:border-indigo-500 focus:ring focus:ring-indigo-500 focus:ring-opacity-50 text-white disabled:opacity-75"
                            />

                            <label className="block text-gray-400 font-medium pt-3">Description</label>
                            <textarea
                                value={teamDetails.description}
                                onChange={(e) => setTeamDetails({...teamDetails, description: e.target.value})}
                                disabled={!isEditing}
                                rows="3"
                                className="w-full p-3 bg-gray-700/70 border border-gray-600 rounded-lg focus:border-indigo-500 focus:ring focus:ring-indigo-500 focus:ring-opacity-50 text-white disabled:opacity-75"
                            ></textarea>
                            
                            <div className="flex justify-between items-center pt-3">
                                {isEditing ? (
                                    <button 
                                        onClick={handleSaveDetails} 
                                        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 rounded-xl transition duration-150 flex items-center justify-center shadow-lg hover:shadow-indigo-500/50"
                                    >
                                        <CheckCircle className="w-5 h-5 mr-2" /> Save Changes
                                    </button>
                                ) : (
                                    <button 
                                        onClick={() => setIsEditing(true)} 
                                        className="w-full bg-gray-700 hover:bg-gray-600 text-indigo-300 font-semibold py-2.5 rounded-xl transition duration-150 flex items-center justify-center border border-gray-600 shadow-md"
                                        disabled={!currentUserIsOwner}
                                    >
                                        <Settings className="w-5 h-5 mr-2" /> Edit Details
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Danger Zone */}
                        <div className="mt-8 border-t border-red-700 pt-4">
                            <h3 className="text-lg font-bold text-red-400 mb-2">Danger Zone</h3>
                            <button
                                onClick={handleLeaveTeam}
                                className="w-full bg-red-800/50 hover:bg-red-700/70 text-red-300 font-semibold py-2 rounded-lg transition duration-150 border border-red-700/50 shadow-inner"
                            >
                                Leave Team
                            </button>
                            {/* Option for owner to delete team */}
                            {currentUserIsOwner && (
                                <button
                                    className="w-full mt-2 bg-red-900 hover:bg-red-800 text-white font-bold py-2 rounded-lg transition duration-150 shadow-lg"
                                >
                                    Delete Team Permanently
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                {/* 2. Team Roster & Invitations (RHS - Two Columns) */}
                <div className="lg:col-span-2 flex flex-col space-y-6">
                    
                    {/* Team Roster */}
                    <div className="team-section flex-grow">
                        <h2 className="text-xl font-bold text-indigo-300 mb-4 border-b border-gray-700/50 pb-2 flex items-center">
                            <Users className="w-5 h-5 mr-2" /> Team Roster ({members.length})
                        </h2>
                        
                        <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2">
                            {members.map(member => (
                                <TeamMemberRow 
                                    key={member.id} 
                                    member={member} 
                                    isOwner={member.id === teamDetails.ownerId}
                                    onRemove={handleRemoveMember}
                                />
                            ))}
                        </div>
                    </div>

                    {/* Invite Member Form */}
                    <div className="team-section">
                        <h2 className="text-xl font-bold text-indigo-300 mb-4 border-b border-gray-700/50 pb-2 flex items-center">
                            <Mail className="w-5 h-5 mr-2" /> Invite New Member
                        </h2 >

                        <form onSubmit={handleInvite} className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-3">
                            <input
                                type="email"
                                placeholder="Enter email address"
                                value={inviteEmail}
                                onChange={(e) => setInviteEmail(e.target.value)}
                                required
                                className="flex-grow p-3 bg-gray-700/70 border border-gray-600 rounded-lg focus:border-indigo-500 focus:ring focus:ring-indigo-500 focus:ring-opacity-50 text-white"
                            />
                            <button
                                type="submit"
                                className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-6 rounded-xl transition duration-150 flex items-center justify-center shadow-md whitespace-nowrap"
                            >
                                <Plus className="w-5 h-5 mr-2" /> Invite
                            </button>
                        </form>
                    </div>

                </div>
            </div>
        </div>
    );
}
