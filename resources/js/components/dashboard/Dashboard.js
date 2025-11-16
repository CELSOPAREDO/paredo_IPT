import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Bar, Doughnut } from 'react-chartjs-2';

const Dashboard = () => {
    const [dashboardData, setDashboardData] = useState({
        totalStudents: 0,
        totalFaculty: 0,
        totalCourses: 0,
        studentsPerCourse: [],
        facultyPerDepartment: [],
        studentGrowth: 0,
        facultyGrowth: 0,
        courseGrowth: 0,
        studentsPerYear: [],
        activeStudents: 0,
        graduatedStudents: 0,
        droppedStudents: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const response = await axios.get('/dashboard');
            const data = response.data;
            
            // Handle different possible field names from backend
            const processedData = {
                totalStudents: data.totalStudents || data.total_students || 0,
                totalFaculty: data.totalFaculty || data.total_faculty || 0,
                totalCourses: data.totalCourses || data.total_courses || data.coursesCount || data.courses_count || (data.courses && data.courses.length) || 0,
                studentsPerCourse: data.studentsPerCourse || data.students_per_course || [],
                facultyPerDepartment: data.facultyPerDepartment || data.faculty_per_department || [],
                studentGrowth: data.studentGrowth || data.student_growth || 0,
                facultyGrowth: data.facultyGrowth || data.faculty_growth || 0,
                courseGrowth: data.courseGrowth || data.course_growth || 0,
                studentsPerYear: data.studentsPerYear || data.students_per_year || [],
                activeStudents: data.activeStudents || data.active_students || 0,
                graduatedStudents: data.graduatedStudents || data.graduated_students || 0,
                droppedStudents: data.droppedStudents || data.dropped_students || 0
            };
            
            setDashboardData(processedData);
            
            // Debug logging to help troubleshoot
            console.log('=== DASHBOARD API DEBUG ===');
            console.log('Full backend response:', data);
            console.log('Available backend fields:', Object.keys(data));
            console.log('Processed data:', processedData);
            
            // Detailed course debugging
            console.log('=== COURSE COUNT DEBUG ===');
            console.log('Looking for courses in these fields:');
            console.log('- data.totalCourses:', data.totalCourses);
            console.log('- data.total_courses:', data.total_courses); 
            console.log('- data.courses:', data.courses);
            console.log('- data.coursesCount:', data.coursesCount);
            console.log('- data.courses_count:', data.courses_count);
            console.log('Final processed totalCourses:', processedData.totalCourses);
            
            if (processedData.totalCourses === 0) {
                console.error('❌ COURSES ISSUE: Dashboard shows 0 courses but you have 3 in settings!');
                console.error('🔧 SOLUTION: Your backend /dashboard endpoint needs to return course count');
                console.error('📋 Expected backend response should include one of these:');
                console.error('   { "totalCourses": 3 } or { "total_courses": 3 }');
            }
            
            // Debug for student status chart
            const totalStatusStudents = processedData.activeStudents + processedData.graduatedStudents + processedData.droppedStudents;
            if (totalStatusStudents === 0) {
                console.warn('All student status counts are 0. The donut chart may not be visible.');
                console.log('Student status data - Active:', processedData.activeStudents, 'Graduated:', processedData.graduatedStudents, 'Dropped:', processedData.droppedStudents);
            }
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
            console.error('Make sure your backend API endpoint /dashboard is working and returns the expected data structure');
        } finally {
            setLoading(false);
        }
    };

    const studentsChartData = {
        labels: dashboardData.studentsPerCourse.map(course => course.name),
        datasets: [
            {
                label: 'Students per Course',
                data: dashboardData.studentsPerCourse.map(course => course.students_count),
                backgroundColor: 'rgba(59, 130, 246, 0.5)',
                borderColor: 'rgba(59, 130, 246, 1)',
                borderWidth: 1
            }
        ]
    };

    const facultyChartData = {
        labels: dashboardData.facultyPerDepartment.map(dept => dept.name),
        datasets: [
            {
                label: 'Faculty per Department',
                data: dashboardData.facultyPerDepartment.map(dept => dept.faculty_count),
                backgroundColor: 'rgba(16, 185, 129, 0.5)',
                borderColor: 'rgba(16, 185, 129, 1)',
                borderWidth: 1
            }
        ]
    };

    // Generate mini bar chart data for stat cards using real trend data
    const generateMiniChartData = (data, isPositive = true) => {
        // Use real data if available, otherwise generate sample data
        const chartData = data && data.length > 0 ? data : [20, 35, 25, 45, 30, 50, 40];
        
        return {
            labels: Array(chartData.length).fill(''),
            datasets: [{
                data: chartData,
                backgroundColor: isPositive ? '#10B981' : '#EF4444',
                borderWidth: 0,
                barThickness: 4,
                borderRadius: 2
            }]
        };
    };

    const miniChartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            tooltip: { enabled: false }
        },
        scales: {
            x: { display: false, grid: { display: false } },
            y: { display: false, grid: { display: false }, beginAtZero: true }
        }
    };

    // Donut chart data - Student Status Distribution
    const donutChartData = {
        labels: ['Active', 'Graduated', 'Dropped'],
        datasets: [{
            data: [
                dashboardData.activeStudents || 1,  // Show at least 1 to make chart visible
                dashboardData.graduatedStudents || 0,
                dashboardData.droppedStudents || 0
            ],
            backgroundColor: ['#059669', '#10B981', '#34D399'],
            borderWidth: 2,
            borderColor: '#ffffff',
            hoverBorderWidth: 3,
            hoverBorderColor: '#ffffff'
        }]
    };

    const donutOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            tooltip: { 
                enabled: true,
                callbacks: {
                    label: function(context) {
                        const label = context.label || '';
                        const value = context.parsed || 0;
                        return `${label}: ${value}`;
                    }
                }
            }
        },
        cutout: '65%',
        elements: {
            arc: {
                borderWidth: 2
            }
        }
    };

    // Students per year chart data
    const studentsPerYearChartData = {
        labels: dashboardData.studentsPerYear?.map(item => item.year_level) || ['1st Year', '2nd Year', '3rd Year', '4th Year'],
        datasets: [{
            label: 'Students',
            data: dashboardData.studentsPerYear?.map(item => item.count) || [0, 0, 0, 0],
            backgroundColor: '#3B82F6',
            borderWidth: 0,
            barThickness: 12,
            borderRadius: 4
        }]
    };

    const areaChartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            tooltip: { enabled: true }
        },
        scales: {
            x: {
                grid: { display: false },
                ticks: { font: { size: 10 }, color: '#9CA3AF' }
            },
            y: {
                grid: { color: '#F3F4F6' },
                ticks: { font: { size: 10 }, color: '#9CA3AF' },
                beginAtZero: true
            }
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="text-center">
                    <svg className="animate-spin h-12 w-12 text-green-600 mx-auto mb-4" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <div className="text-lg font-medium text-gray-600">Loading dashboard...</div>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Top Row - Three Stat Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-0">
                {/* Total Students Card */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <p className="text-sm font-medium text-gray-900 mb-3">Total Students</p>
                    <div className="flex items-end justify-between mb-4">
                        <p className="text-3xl font-bold text-gray-900">{dashboardData.totalStudents?.toLocaleString() || 0}</p>
                        <div className={`flex items-center ${dashboardData.studentGrowth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={dashboardData.studentGrowth >= 0 ? "M13 7l5 5m0 0l-5 5m5-5H6" : "M13 17l5-5m0 0l-5-5m5 5H6"} />
                            </svg>
                            <span className="text-sm font-medium">{dashboardData.studentGrowth >= 0 ? '+' : ''}{dashboardData.studentGrowth?.toFixed(1) || 0}%</span>
                        </div>
                    </div>
                    <p className="text-xs text-gray-500 mb-3">vs last month</p>
                    <div className="h-12">
                        <Bar data={generateMiniChartData(dashboardData.studentsPerCourse?.slice(0, 7)?.map(c => c.students_count), dashboardData.studentGrowth >= 0)} options={miniChartOptions} />
                    </div>
                </div>

                {/* Total Faculty Card */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <p className="text-sm font-medium text-gray-900 mb-3">Total Faculty</p>
                    <div className="flex items-end justify-between mb-4">
                        <p className="text-3xl font-bold text-gray-900">{dashboardData.totalFaculty?.toLocaleString() || 0}</p>
                        <div className={`flex items-center ${dashboardData.facultyGrowth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={dashboardData.facultyGrowth >= 0 ? "M13 7l5 5m0 0l-5 5m5-5H6" : "M13 17l5-5m0 0l-5-5m5 5H6"} />
                            </svg>
                            <span className="text-sm font-medium">{dashboardData.facultyGrowth >= 0 ? '+' : ''}{dashboardData.facultyGrowth?.toFixed(1) || 0}%</span>
                        </div>
                    </div>
                    <p className="text-xs text-gray-500 mb-3">vs last month</p>
                    <div className="h-12">
                        <Bar data={generateMiniChartData(dashboardData.facultyPerDepartment?.slice(0, 7)?.map(d => d.faculty_count), dashboardData.facultyGrowth >= 0)} options={miniChartOptions} />
                    </div>
                </div>

                {/* Total Courses Card */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <p className="text-sm font-medium text-gray-900 mb-3">Total Courses</p>
                    <div className="flex items-end justify-between mb-4">
                        <p className="text-3xl font-bold text-gray-900">{dashboardData.totalCourses?.toLocaleString() || 0}</p>
                        <div className={`flex items-center ${dashboardData.courseGrowth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={dashboardData.courseGrowth >= 0 ? "M13 7l5 5m0 0l-5 5m5-5H6" : "M13 17l5-5m0 0l-5-5m5 5H6"} />
                            </svg>
                            <span className="text-sm font-medium">{dashboardData.courseGrowth >= 0 ? '+' : ''}{dashboardData.courseGrowth?.toFixed(1) || 0}%</span>
                        </div>
                    </div>
                    <p className="text-xs text-gray-500 mb-3">vs last month</p>
                    <div className="h-12">
                        <Bar data={generateMiniChartData([dashboardData.totalCourses || 0, dashboardData.totalStudents || 0, dashboardData.totalFaculty || 0], dashboardData.courseGrowth >= 0)} options={miniChartOptions} />
                    </div>
                </div>
            </div>

            {/* Bottom Row - Two Large Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Student Status Distribution - Donut Chart */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <div className="mb-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-1">Student Status</h3>
                        <p className="text-sm text-gray-500">Distribution by current status</p>
                    </div>
                    <div className="relative h-64 flex items-center justify-center">
                        <div className="absolute inset-0 flex items-center justify-center">
                            <div className="text-center">
                                <p className="text-xs text-gray-500 mb-1">Total</p>
                                <p className="text-2xl font-bold text-gray-900">{dashboardData.totalStudents?.toLocaleString() || 0}</p>
                            </div>
                        </div>
                        <Doughnut data={donutChartData} options={donutOptions} />
                    </div>
                    <div className="flex justify-center gap-6 mt-4">
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-green-700"></div>
                            <span className="text-xs text-gray-600">Active ({dashboardData.activeStudents || 0})</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-green-500"></div>
                            <span className="text-xs text-gray-600">Graduated ({dashboardData.graduatedStudents || 0})</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-green-300"></div>
                            <span className="text-xs text-gray-600">Dropped ({dashboardData.droppedStudents || 0})</span>
                        </div>
                    </div>
                </div>

                {/* Students per Year Level - Bar Chart */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 mb-1">Students by Year Level</h3>
                            <p className="text-sm text-gray-500">Current academic year distribution</p>
                        </div>
                        <select className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-500">
                            <option>Current Year</option>
                            <option>Previous Year</option>
                        </select>
                    </div>
                    <div className="mb-4 flex gap-4">
                        <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-blue-600"></div>
                            <span className="text-xs text-gray-600">Students</span>
                        </div>
                    </div>
                    <div className="h-48">
                        <Bar data={studentsPerYearChartData} options={areaChartOptions} />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;

