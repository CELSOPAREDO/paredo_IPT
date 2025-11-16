import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Archive = () => {
    const [activeType, setActiveType] = useState('students');
    const [archiveData, setArchiveData] = useState({
        students: [],
        faculty: [],
        courses: [],
        departments: [],
        academic_years: []
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchArchiveData();
    }, []);

    const fetchArchiveData = async () => {
        setLoading(true);
        try {
            const response = await axios.get('/archive');
            console.log('Archive data received:', response.data); // Debug log
            setArchiveData(response.data);
        } catch (error) {
            console.error('Error fetching archive data:', error);
            alert('Failed to load archive data. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleRestore = async (type, id) => {
        if (!window.confirm('Are you sure you want to restore this item?')) {
            return;
        }

        try {
            console.log(`Restoring ${type} with id ${id}`); // Debug log
            await axios.post(`/${type}/${id}/restore`);
            await fetchArchiveData();
            alert('Item restored successfully!');
        } catch (error) {
            console.error('Error restoring item:', error);
            alert(`Failed to restore item: ${error.response?.data?.message || error.message}`);
        }
    };

    const typeConfig = {
        students: {
            label: 'Students',
            icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z',
            color: 'blue'
        },
        faculty: {
            label: 'Faculty',
            icon: 'M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z',
            color: 'purple'
        },
        courses: {
            label: 'Courses',
            icon: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253',
            color: 'green'
        },
        departments: {
            label: 'Departments',
            icon: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4',
            color: 'orange'
        },
        academic_years: {
            label: 'Academic Years',
            icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z',
            color: 'indigo'
        }
    };

    const renderStudentCard = (item) => (
        <div key={item.id} className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
                <div className="flex items-start space-x-4 flex-1">
                    <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                        <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={typeConfig.students.icon} />
                        </svg>
                    </div>
                    <div className="flex-1 min-w-0">
                        <h3 className="text-lg font-semibold text-gray-900 truncate">{item.name}</h3>
                        <div className="mt-1 space-y-1">
                            <p className="text-sm text-gray-600">Student #: {item.student_number}</p>
                            <p className="text-sm text-gray-600">Email: {item.email}</p>
                            <p className="text-sm text-gray-600">Course: {item.course}</p>
                            <p className="text-sm text-gray-600">Department: {item.department}</p>
                            <p className="text-sm text-gray-600">Year Level: {item.year_level}</p>
                        </div>
                        <p className="text-xs text-gray-400 mt-2">Archived: {new Date(item.archived_at).toLocaleDateString()}</p>
                    </div>
                </div>
                <button
                    onClick={() => handleRestore('students', item.id)}
                    className="ml-4 flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
                >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    Restore
                </button>
            </div>
        </div>
    );

    const renderFacultyCard = (item) => (
        <div key={item.id} className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
                <div className="flex items-start space-x-4 flex-1">
                    <div className="h-12 w-12 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0">
                        <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={typeConfig.faculty.icon} />
                        </svg>
                    </div>
                    <div className="flex-1 min-w-0">
                        <h3 className="text-lg font-semibold text-gray-900 truncate">{item.name}</h3>
                        <div className="mt-1 space-y-1">
                            <p className="text-sm text-gray-600">Employee ID: {item.employee_id}</p>
                            <p className="text-sm text-gray-600">Email: {item.email}</p>
                            <p className="text-sm text-gray-600">Position: {item.position}</p>
                            <p className="text-sm text-gray-600">Department: {item.department}</p>
                        </div>
                        <p className="text-xs text-gray-400 mt-2">Archived: {new Date(item.archived_at).toLocaleDateString()}</p>
                    </div>
                </div>
                <button
                    onClick={() => handleRestore('faculty', item.id)}
                    className="ml-4 flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
                >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    Restore
                </button>
            </div>
        </div>
    );

    const renderCourseCard = (item) => (
        <div key={item.id} className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
                <div className="flex items-start space-x-4 flex-1">
                    <div className="h-12 w-12 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                        <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={typeConfig.courses.icon} />
                        </svg>
                    </div>
                    <div className="flex-1 min-w-0">
                        <h3 className="text-lg font-semibold text-gray-900 truncate">{item.name}</h3>
                        <div className="mt-1 space-y-1">
                            <p className="text-sm text-gray-600">Code: {item.code}</p>
                            <p className="text-sm text-gray-600">Department: {item.department}</p>
                            {item.description && <p className="text-sm text-gray-600">Description: {item.description}</p>}
                        </div>
                        <p className="text-xs text-gray-400 mt-2">Archived: {new Date(item.archived_at).toLocaleDateString()}</p>
                    </div>
                </div>
                <button
                    onClick={() => handleRestore('courses', item.id)}
                    className="ml-4 flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
                >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    Restore
                </button>
            </div>
        </div>
    );

    const renderDepartmentCard = (item) => (
        <div key={item.id} className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
                <div className="flex items-start space-x-4 flex-1">
                    <div className="h-12 w-12 rounded-full bg-orange-100 flex items-center justify-center flex-shrink-0">
                        <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={typeConfig.departments.icon} />
                        </svg>
                    </div>
                    <div className="flex-1 min-w-0">
                        <h3 className="text-lg font-semibold text-gray-900 truncate">{item.name}</h3>
                        <div className="mt-1 space-y-1">
                            <p className="text-sm text-gray-600">Code: {item.code}</p>
                            {item.description && <p className="text-sm text-gray-600">Description: {item.description}</p>}
                        </div>
                        <p className="text-xs text-gray-400 mt-2">Archived: {new Date(item.archived_at).toLocaleDateString()}</p>
                    </div>
                </div>
                <button
                    onClick={() => handleRestore('departments', item.id)}
                    className="ml-4 flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
                >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    Restore
                </button>
            </div>
        </div>
    );

    const renderAcademicYearCard = (item) => (
        <div key={item.id} className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
                <div className="flex items-start space-x-4 flex-1">
                    <div className="h-12 w-12 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0">
                        <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={typeConfig.academic_years.icon} />
                        </svg>
                    </div>
                    <div className="flex-1 min-w-0">
                        <h3 className="text-lg font-semibold text-gray-900 truncate">{item.year}</h3>
                        <div className="mt-1 space-y-1">
                            <p className="text-sm text-gray-600">Semester: {item.semester}</p>
                            <p className="text-sm text-gray-600">Start: {new Date(item.start_date).toLocaleDateString()}</p>
                            <p className="text-sm text-gray-600">End: {new Date(item.end_date).toLocaleDateString()}</p>
                        </div>
                        <p className="text-xs text-gray-400 mt-2">Archived: {new Date(item.archived_at).toLocaleDateString()}</p>
                    </div>
                </div>
                <button
                    onClick={() => handleRestore('academic-years', item.id)}
                    className="ml-4 flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
                >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    Restore
                </button>
            </div>
        </div>
    );

    const renderContent = () => {
        const data = archiveData[activeType] || [];
        
        if (data.length === 0) {
            return (
                <div className="text-center py-16">
                    <div className="mx-auto h-16 w-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                        <svg className="h-8 w-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                        </svg>
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-1">No archived items</h3>
                    <p className="text-sm text-gray-500">There are no archived {typeConfig[activeType].label.toLowerCase()} at this time.</p>
                </div>
            );
        }

        return (
            <div className="grid gap-4">
                {activeType === 'students' && data.map(renderStudentCard)}
                {activeType === 'faculty' && data.map(renderFacultyCard)}
                {activeType === 'courses' && data.map(renderCourseCard)}
                {activeType === 'departments' && data.map(renderDepartmentCard)}
                {activeType === 'academic_years' && data.map(renderAcademicYearCard)}
            </div>
        );
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="text-center">
                    <svg className="animate-spin h-12 w-12 text-gray-600 mx-auto mb-4" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <div className="text-lg font-medium text-gray-600">Loading archived items...</div>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="mb-8">
                <h2 className="text-3xl font-bold text-gray-900 mb-2">Archive</h2>
                <p className="text-gray-600">View and restore archived items</p>
            </div>

            {/* Type Filter Tabs */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-1">
                <nav className="flex flex-wrap gap-2">
                    {Object.entries(typeConfig).map(([key, config]) => {
                        const count = archiveData[key]?.length || 0;
                        const isActive = activeType === key;
                        const bgColorClass = isActive ? 
                            (config.color === 'blue' ? 'bg-blue-600' :
                             config.color === 'purple' ? 'bg-purple-600' :
                             config.color === 'green' ? 'bg-green-600' :
                             config.color === 'orange' ? 'bg-orange-600' :
                             'bg-indigo-600') : '';
                        
                        return (
                            <button
                                key={key}
                                onClick={() => setActiveType(key)}
                                className={`${
                                    isActive
                                        ? `${bgColorClass} text-white`
                                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                                } px-6 py-3 rounded-lg font-semibold text-sm transition-all duration-200 transform hover:scale-105 flex items-center gap-2`}
                            >
                                {config.label}
                                <span className={`${
                                    isActive ? 'bg-white/20' : 'bg-gray-200'
                                } px-2 py-0.5 rounded-full text-xs font-bold`}>
                                    {count}
                                </span>
                            </button>
                        );
                    })}
                </nav>
            </div>

            {/* Content */}
            <div className="mt-6">
                {renderContent()}
            </div>
        </div>
    );
};

export default Archive;

