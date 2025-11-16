import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Login from './auth/Login';
import Dashboard from './dashboard/Dashboard';
import Students from './students/Students';
import Faculty from './faculty/Faculty';
import SystemSettings from './settings/SystemSettings';
import Reports from './reports/Reports';
import Profile from './profile/Profile';

// Configure axios defaults
axios.defaults.baseURL = '/api';
axios.defaults.headers.common['Content-Type'] = 'application/json';
axios.defaults.headers.common['Accept'] = 'application/json';

const App = () => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem('token'));
    const [activeTab, setActiveTab] = useState('dashboard');
    const [loading, setLoading] = useState(false);
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [dropdownOpen, setDropdownOpen] = useState(false);

    useEffect(() => {
        if (token) {
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            // Only fetch user if we don't already have user data
            if (!user) {
                fetchUser();
            }
        }
    }, [token]);

    const fetchUser = async () => {
        try {
            const response = await axios.get('/profile');
            setUser(response.data);
        } catch (error) {
            console.error('Error fetching user:', error);
            // Don't auto-logout for now - the user is logged in successfully
            // logout();
        }
    };

    const login = (userData, token) => {
        setUser(userData);
        setToken(token);
        localStorage.setItem('token', token);
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        // Don't fetch user profile immediately - we already have the user data
    };

    const logout = () => {
        setUser(null);
        setToken(null);
        localStorage.removeItem('token');
        delete axios.defaults.headers.common['Authorization'];
        setActiveTab('dashboard');
    };

    const renderContent = () => {
        if (!user) {
            return <Login onLogin={login} />;
        }

        switch (activeTab) {
            case 'dashboard':
                return <Dashboard />;
            case 'students':
                return <Students />;
            case 'faculty':
                return <Faculty />;
            case 'reports':
                return <Reports />;
            case 'settings':
                return <SystemSettings />;
            case 'profile':
                return <Profile user={user} onUpdate={fetchUser} onLogout={logout} />;
            default:
                return <Dashboard />;
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-xl">Loading...</div>
            </div>
        );
    }

    // If user is not logged in, render Login without container wrapper
    if (!user) {
        return <Login onLogin={login} />;
    }

    const overviewItems = [
        { id: 'dashboard', label: 'Dashboard', icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z' },
        { id: 'students', label: 'Students', icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z' },
        { id: 'faculty', label: 'Faculty', icon: 'M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z' },
        { id: 'reports', label: 'Reports', icon: 'M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' },
    ];

    const managementItems = [
        { id: 'settings', label: 'Settings', icon: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z' },
        { id: 'profile', label: 'User', icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z' },
    ];

    return (
        <div className="min-h-screen bg-white flex">
            {/* Left Sidebar */}
            <aside className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-white border-r border-gray-200 fixed left-0 top-0 h-screen transition-all duration-300 z-30`}>
                <div className="p-6">
                    {/* Logo */}
                    <div className="flex items-center mb-8">
                        <div className="h-10 w-10 rounded-lg bg-green-500 flex items-center justify-center">
                            <span className="text-white font-bold text-xl">M.</span>
                        </div>
                        {sidebarOpen && <span className="ml-3 text-xl font-bold text-gray-900">SFM</span>}
                    </div>

                    {/* OVERVIEW Section */}
                    <div className="mb-8">
                        {sidebarOpen && <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">OVERVIEW</p>}
                        <nav className="space-y-1">
                            {overviewItems.map((item) => (
                                <button
                                    key={item.id}
                                    onClick={() => setActiveTab(item.id)}
                                    className={`w-full flex items-center ${sidebarOpen ? 'justify-start px-4 py-3' : 'justify-center py-3'} rounded-lg transition-colors ${
                                        activeTab === item.id
                                            ? 'bg-green-50 text-green-600'
                                            : 'text-gray-600 hover:bg-gray-50'
                                    }`}
                                >
                                    <svg className={`w-5 h-5 ${sidebarOpen ? 'mr-3' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon} />
                                    </svg>
                                    {sidebarOpen && <span className="text-sm font-medium">{item.label}</span>}
                                </button>
                            ))}
                        </nav>
                    </div>

                    {/* MANAGEMENT Section */}
                    <div>
                        {sidebarOpen && <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">MANAGEMENT</p>}
                        <nav className="space-y-1">
                            {managementItems.map((item) => (
                                <button
                                    key={item.id}
                                    onClick={() => setActiveTab(item.id)}
                                    className={`w-full flex items-center ${sidebarOpen ? 'justify-between px-4 py-3' : 'justify-center py-3'} rounded-lg transition-colors ${
                                        activeTab === item.id
                                            ? 'bg-green-50 text-green-600'
                                            : 'text-gray-600 hover:bg-gray-50'
                                    }`}
                                >
                                    <div className="flex items-center">
                                        <svg className={`w-5 h-5 ${sidebarOpen ? 'mr-3' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon} />
                                        </svg>
                                        {sidebarOpen && <span className="text-sm font-medium">{item.label}</span>}
                                    </div>
                                    {sidebarOpen && (
                                        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                        </svg>
                                    )}
                                </button>
                            ))}
                        </nav>
                    </div>
                </div>
            </aside>

            {/* Main Content Area */}
            <div className={`flex-1 ${sidebarOpen ? 'ml-64' : 'ml-20'} transition-all duration-300`}>
                {/* Top Header */}
                <header className="bg-white border-b border-gray-200 sticky top-0 z-20 h-16">
                    <div className="h-full px-6 flex items-center justify-between">
                        {/* Left Side */}
                        <div className="flex items-center gap-4">
                            <button
                                onClick={() => setSidebarOpen(!sidebarOpen)}
                                className="text-gray-400 hover:text-gray-600 transition-colors"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                                </svg>
                            </button>
                           
                        </div>

                        {/* Right Side */}
                        <div className="flex items-center gap-4">
                            {/* Profile Dropdown */}
                            <div className="relative">
                                <button 
                                    onClick={() => setDropdownOpen(!dropdownOpen)}
                                    onMouseEnter={() => setDropdownOpen(true)}
                                    className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center cursor-pointer hover:shadow-lg transition-shadow"
                                >
                                    <span className="text-sm font-bold text-white">{user.name.charAt(0).toUpperCase()}</span>
                                </button>

                                {/* Dropdown Menu */}
                                {dropdownOpen && (
                                    <div 
                                        onMouseLeave={() => setDropdownOpen(false)}
                                        className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50"
                                    >
                                        <div className="px-4 py-3 border-b border-gray-100">
                                            <p className="text-sm font-semibold text-gray-900">{user.name}</p>
                                            <p className="text-xs text-gray-500">{user.email}</p>
                                        </div>
                                        <button
                                            onClick={() => {
                                                setDropdownOpen(false);
                                                logout();
                                            }}
                                            className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors flex items-center gap-2"
                                        >
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                                            </svg>
                                            Logout
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </header>

                {/* Main Content */}
                <main className="p-6">
                    {renderContent()}
                </main>
            </div>
        </div>
    );
};

export default App;

