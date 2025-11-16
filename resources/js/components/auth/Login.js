import React, { useState, useMemo } from 'react';
import axios from 'axios';

const Login = ({ onLogin }) => {
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        remember: false
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
        setFormData({
            ...formData,
            [e.target.name]: value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const response = await axios.post('/login', formData);
            onLogin(response.data.user, response.data.token);
        } catch (error) {
            setError(error.response?.data?.message || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    // Generate star specks for background - memoized to keep them consistent
    const stars = useMemo(() => {
        return Array.from({ length: 50 }, (_, i) => ({
            id: i,
            x: Math.random() * 100,
            y: Math.random() * 100,
            size: Math.random() * 3 + 1,
            opacity: Math.random() * 0.5 + 0.3
        }));
    }, []);

    return (
        <div 
            className="fixed inset-0 w-full h-full flex items-center justify-center relative overflow-y-auto overflow-x-hidden" 
            style={{
                margin: 0,
                padding: 0,
                width: '100vw',
                height: '100vh',
                minHeight: '100vh',
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: '#8BC34A'
            }}
        >
            {/* Blurred Mountain Background */}
            <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 0 }}>
                <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 256" preserveAspectRatio="none" style={{ filter: 'blur(8px)', opacity: 0.9 }}>
                    <defs>
                        <linearGradient id="bgSkyGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                            <stop offset="0%" stopColor="#8BC34A" />
                            <stop offset="100%" stopColor="#008080" />
                        </linearGradient>
                        <radialGradient id="bgSunGlow" cx="50%" cy="30%">
                            <stop offset="0%" stopColor="#A7D96F" stopOpacity="1" />
                            <stop offset="100%" stopColor="#A7D96F" stopOpacity="0.3" />
                        </radialGradient>
                    </defs>
                    
                    {/* Sky */}
                    <rect width="400" height="256" fill="url(#bgSkyGradient)" />
                    
                    {/* Sun/Moon Glow */}
                    <circle cx="200" cy="80" r="40" fill="url(#bgSunGlow)" />
                    <circle cx="200" cy="80" r="25" fill="#A7D96F" />
                    
                    {/* Mountains - Back Layer */}
                    <path d="M0,180 L80,120 L160,140 L240,100 L320,130 L400,110 L400,256 L0,256 Z" fill="#005F60" />
                    
                    {/* Mountains - Middle Layer */}
                    <path d="M0,200 L100,140 L200,160 L300,120 L400,150 L400,256 L0,256 Z" fill="#004D40" />
                    
                    {/* Mountains - Front Layer */}
                    <path d="M0,220 L120,160 L220,180 L280,150 L400,180 L400,256 L0,256 Z" fill="#00695C" />
                    
                    {/* Trees */}
                    <path d="M60,180 L50,220 L70,220 Z" fill="#004D40" />
                    <rect x="58" y="220" width="4" height="15" fill="#004D40" />
                    
                    <path d="M320,170 L310,210 L330,210 Z" fill="#004D40" />
                    <rect x="318" y="210" width="4" height="12" fill="#004D40" />
                    <path d="M340,175 L330,215 L350,215 Z" fill="#004D40" />
                    <rect x="338" y="215" width="4" height="10" fill="#004D40" />
                    <path d="M360,165 L350,205 L370,205 Z" fill="#004D40" />
                    <rect x="358" y="205" width="4" height="15" fill="#004D40" />
                </svg>
            </div>

            {/* Star specks background */}
            <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 1 }}>
                {stars.map(star => (
                    <div
                        key={star.id}
                        className="absolute"
                        style={{
                            left: `${star.x}%`,
                            top: `${star.y}%`,
                            width: `${star.size}px`,
                            height: `${star.size}px`,
                            opacity: star.opacity,
                            background: 'white',
                            clipPath: 'polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)',
                            transform: 'translate(-50%, -50%)'
                        }}
                    />
                ))}
            </div>

            {/* Main Login Card */}
            <div className="relative z-10 w-full max-w-md px-4" style={{ paddingTop: '80px', paddingBottom: '80px' }}>
                <div className="bg-white rounded-3xl shadow-2xl overflow-hidden" style={{ borderRadius: '30px' }}>
                    {/* Welcome Banner Section with Landscape */}
                    <div className="relative h-64 overflow-hidden" style={{
                        background: 'linear-gradient(to bottom, #8BC34A, #008080)'
                    }}>
                        {/* Landscape Illustration */}
                        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 256" preserveAspectRatio="none">
                            {/* Sky Gradient */}
                            <defs>
                                <linearGradient id="skyGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                                    <stop offset="0%" stopColor="#8BC34A" />
                                    <stop offset="100%" stopColor="#008080" />
                                </linearGradient>
                                <radialGradient id="sunGlow" cx="50%" cy="30%">
                                    <stop offset="0%" stopColor="#A7D96F" stopOpacity="1" />
                                    <stop offset="100%" stopColor="#A7D96F" stopOpacity="0.3" />
                                </radialGradient>
                            </defs>
                            
                            {/* Sky */}
                            <rect width="400" height="256" fill="url(#skyGradient)" />
                            
                            {/* Sun/Moon Glow */}
                            <circle cx="200" cy="80" r="40" fill="url(#sunGlow)" />
                            <circle cx="200" cy="80" r="25" fill="#A7D96F" />
                            
                            {/* Mountains - Back Layer */}
                            <path d="M0,180 L80,120 L160,140 L240,100 L320,130 L400,110 L400,256 L0,256 Z" fill="#005F60" />
                            
                            {/* Mountains - Middle Layer */}
                            <path d="M0,200 L100,140 L200,160 L300,120 L400,150 L400,256 L0,256 Z" fill="#004D40" />
                            
                            {/* Mountains - Front Layer */}
                            <path d="M0,220 L120,160 L220,180 L280,150 L400,180 L400,256 L0,256 Z" fill="#00695C" />
                            
                            {/* Trees */}
                            {/* Left Tree */}
                            <path d="M60,180 L50,220 L70,220 Z" fill="#004D40" />
                            <rect x="58" y="220" width="4" height="15" fill="#004D40" />
                            
                            {/* Right Tree Cluster */}
                            <path d="M320,170 L310,210 L330,210 Z" fill="#004D40" />
                            <rect x="318" y="210" width="4" height="12" fill="#004D40" />
                            <path d="M340,175 L330,215 L350,215 Z" fill="#004D40" />
                            <rect x="338" y="215" width="4" height="10" fill="#004D40" />
                            <path d="M360,165 L350,205 L370,205 Z" fill="#004D40" />
                            <rect x="358" y="205" width="4" height="15" fill="#004D40" />
                        </svg>
                        
                        {/* Welcome Text */}
                        <div className="absolute inset-0 flex flex-col items-center justify-center px-8 z-10">
                            <h2 className="text-3xl font-bold text-white mb-4 text-center" style={{ fontFamily: 'sans-serif', size: 70 }}>
                                Welcome to the SFM
                            </h2>
                            <p className="text-white text-sm text-center leading-relaxed" style={{ fontFamily: 'sans-serif', maxWidth: '300px' }}>
                                This is a Student and Faculty Management System made by FSUU Student Plaza and Paredo.
                            </p>
                        </div>
                    </div>

                    {/* Login Form Section */}
                    <div className="bg-white px-8 py-10">
                        <h3 className="text-center text-2xl font-semibold mb-8" style={{ 
                            color: '#333333',
                            fontFamily: 'sans-serif',
                            textTransform: 'uppercase',
                            letterSpacing: '2px'
                        }}>
                            USER LOGIN
                        </h3>

                        {error && (
                            <div className="mb-6 bg-red-50 border-l-4 border-red-500 text-red-700 px-4 py-3 rounded-r-lg flex items-center animate-shake">
                                <svg className="h-5 w-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                                </svg>
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Username Field */}
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none z-10">
                                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                    </svg>
                                </div>
                                <input
                                    id="email"
                                    name="email"
                                    type="text"
                                    required
                                    className="w-full pl-12 pr-4 py-4 rounded-full text-white placeholder-white focus:outline-none focus:ring-2 focus:ring-white focus:ring-opacity-50 transition-all duration-200"
                                    style={{
                                        backgroundColor: '#006970',
                                        fontFamily: 'sans-serif',
                                        color: '#FFFFFF'
                                    }}
                                    placeholder="Username"
                                    value={formData.email}
                                    onChange={handleChange}
                                />
                            </div>

                            {/* Password Field */}
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none z-10">
                                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                    </svg>
                                </div>
                                <input
                                    id="password"
                                    name="password"
                                    type="password"
                                    required
                                    className="w-full pl-12 pr-4 py-4 rounded-full text-white placeholder-white focus:outline-none focus:ring-2 focus:ring-white focus:ring-opacity-50 transition-all duration-200"
                                    style={{
                                        backgroundColor: '#006970',
                                        fontFamily: 'sans-serif',
                                        color: '#FFFFFF'
                                    }}
                                    placeholder="Password"
                                    value={formData.password}
                                    onChange={handleChange}
                                />
                            </div>

                            {/* Remember and Forgot Password */}
                            <div className="flex justify-between items-center">
                                <label className="flex items-center cursor-pointer" style={{ color: '#333333', fontFamily: 'sans-serif' }}>
                                    <input
                                        type="checkbox"
                                        name="remember"
                                        checked={formData.remember}
                                        onChange={handleChange}
                                        className="mr-2 w-4 h-4 text-teal-600 border-gray-300 rounded focus:ring-teal-500"
                                    />
                                    <span>Remember</span>
                                </label>
                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        // Handle forgot password logic here
                                    }}
                                    className="text-sm hover:underline focus:outline-none"
                                    style={{ color: '#42A5F5', fontFamily: 'sans-serif', background: 'none', border: 'none', cursor: 'pointer' }}
                                >
                                    Forgot Password?
                                </button>
                            </div>

                            {/* Login Button */}
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-4 rounded-full text-white font-semibold focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-600 disabled:opacity-50 disabled:cursor-not-allowed transform transition-all duration-200 hover:scale-105 active:scale-95"
                                style={{
                                    backgroundColor: '#006970',
                                    fontFamily: 'sans-serif'
                                }}
                            >
                                {loading ? (
                                    <span className="flex items-center justify-center">
                                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        Logging in...
                                    </span>
                                ) : (
                                    'Login'
                                )}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;

