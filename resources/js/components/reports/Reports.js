import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Reports = () => {
    const [activeTab, setActiveTab] = useState('students');
    const [studentsReport, setStudentsReport] = useState([]);
    const [facultyReport, setFacultyReport] = useState([]);
    const [courses, setCourses] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [academicYears, setAcademicYears] = useState([]);
    const [loading, setLoading] = useState(false);
    const [reportGenerated, setReportGenerated] = useState(false);
    
    const [filters, setFilters] = useState({
        course_id: '',
        department_id: '',
        academic_year_id: '',
        year_level: '',
        status: '',
        position: ''
    });

    useEffect(() => {
        fetchCourses();
        fetchDepartments();
        fetchAcademicYears();
    }, []);

    const fetchCourses = async () => {
        try {
            const response = await axios.get('/courses');
            setCourses(response.data || []);
        } catch (error) {
            console.error('Error fetching courses:', error);
            setCourses([]);
        }
    };

    const fetchDepartments = async () => {
        try {
            const response = await axios.get('/departments');
            setDepartments(response.data || []);
        } catch (error) {
            console.error('Error fetching departments:', error);
            setDepartments([]);
        }
    };

    const fetchAcademicYears = async () => {
        try {
            const response = await axios.get('/academic-years');
            setAcademicYears(response.data || []);
        } catch (error) {
            console.error('Error fetching academic years:', error);
            setAcademicYears([]);
        }
    };

    const generateReport = async () => {
        setLoading(true);
        setReportGenerated(false);
        try {
            if (activeTab === 'students') {
                await fetchStudentsReport();
            } else {
                await fetchFacultyReport();
            }
            setReportGenerated(true);
        } catch (error) {
            console.error('Error generating report:', error);
            alert('Failed to generate report. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const fetchStudentsReport = async () => {
        try {
            const params = new URLSearchParams();
            if (filters.course_id) params.append('course_id', filters.course_id);
            if (filters.department_id) params.append('department_id', filters.department_id);
            if (filters.academic_year_id) params.append('academic_year_id', filters.academic_year_id);
            if (filters.year_level) params.append('year_level', filters.year_level);
            if (filters.status) params.append('status', filters.status);

            const response = await axios.get(`/reports/students-by-course?${params}`);
            setStudentsReport(response.data.students || []);
        } catch (error) {
            console.error('Error fetching students report:', error);
            setStudentsReport([]);
            throw error;
        }
    };

    const fetchFacultyReport = async () => {
        try {
            const params = new URLSearchParams();
            if (filters.department_id) params.append('department_id', filters.department_id);
            if (filters.position) params.append('position', filters.position);
            if (filters.status) params.append('status', filters.status);

            const response = await axios.get(`/reports/faculty-by-department?${params}`);
            setFacultyReport(response.data.faculty || []);
        } catch (error) {
            console.error('Error fetching faculty report:', error);
            setFacultyReport([]);
            throw error;
        }
    };

    const exportToCSV = (data, filename) => {
        if (data.length === 0) {
            alert('No data to export');
            return;
        }

        const headers = activeTab === 'students' 
            ? ['Student Number', 'Name', 'Email', 'Course', 'Department', 'Year Level', 'Status']
            : ['Employee ID', 'Name', 'Email', 'Position', 'Department', 'Status'];

        const csvContent = [
            headers.join(','),
            ...data.map(item => {
                if (activeTab === 'students') {
                    return [
                        item.student_number,
                        `"${item.first_name} ${item.last_name}"`,
                        item.email,
                        item.course?.name || '',
                        item.department?.name || '',
                        item.year_level,
                        item.status
                    ].join(',');
                } else {
                    return [
                        item.employee_id,
                        `"${item.first_name} ${item.last_name}"`,
                        item.email,
                        item.position,
                        item.department?.name || '',
                        item.status
                    ].join(',');
                }
            })
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
    };

    // Use the print window to allow users to Print or Save as PDF from browser
    const exportToPDF = () => {
        // For browser PDF export, open the printable view which triggers print dialog
        // Users can choose "Save as PDF" in the print dialog.
        handlePrint();
    };

    const handlePrint = () => {
        const data = activeTab === 'students' ? studentsReport : facultyReport;
        
        if (data.length === 0) {
            alert('No data to print');
            return;
        }

        const currentYear = new Date().getFullYear();
        const reportTitle = activeTab === 'students' 
            ? `List of Students - Academic Year ${currentYear}-${currentYear + 1}`
            : `List of Faculty Members - Academic Year ${currentYear}-${currentYear + 1}`;
        
        let filterInfo = '';
        if (activeTab === 'students') {
            const selectedCourse = courses.find(c => c.id == filters.course_id);
            const selectedDept = departments.find(d => d.id == filters.department_id);
            const selectedAcadYear = academicYears.find(ay => ay.id == filters.academic_year_id);
            
            const filterParts = [];
            if (selectedCourse) filterParts.push(`Course: ${selectedCourse.name}`);
            if (selectedDept) filterParts.push(`Department: ${selectedDept.name}`);
            if (selectedAcadYear) filterParts.push(`Academic Year: ${selectedAcadYear.year}`);
            if (filters.year_level) filterParts.push(`Year Level: ${filters.year_level}`);
            if (filters.status) filterParts.push(`Status: ${filters.status}`);
            
            filterInfo = filterParts.length > 0 ? filterParts.join(', ') : 'All Students';
        } else {
            const selectedDept = departments.find(d => d.id == filters.department_id);
            
            const filterParts = [];
            if (selectedDept) filterParts.push(`Department: ${selectedDept.name}`);
            if (filters.position) filterParts.push(`Position: ${filters.position}`);
            if (filters.status) filterParts.push(`Status: ${filters.status}`);
            
            filterInfo = filterParts.length > 0 ? filterParts.join(', ') : 'All Faculty';
        }
        
        const printWindow = window.open('', '_blank');
        printWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>${reportTitle}</title>
                <style>
                    @media print {
                        @page { margin: 1cm; }
                    }
                    body {
                        font-family: Arial, sans-serif;
                        margin: 20px;
                    }
                    .header {
                        background: linear-gradient(135deg, #22c55e 0%, #16a34a 100%);
                        color: white;
                        padding: 30px;
                        text-align: center;
                        margin-bottom: 20px;
                        border-radius: 8px;
                    }
                    .header h1 {
                        margin: 0;
                        font-size: 28px;
                        font-weight: bold;
                    }
                    .header p {
                        margin: 5px 0 0 0;
                        font-size: 14px;
                        opacity: 0.9;
                    }
                    .report-title {
                        text-align: center;
                        font-size: 20px;
                        font-weight: bold;
                        margin: 20px 0;
                        color: #1f2937;
                    }
                    .filter-info {
                        text-align: center;
                        font-size: 12px;
                        color: #6b7280;
                        margin-bottom: 20px;
                    }
                    table {
                        width: 100%;
                        border-collapse: collapse;
                        margin-top: 20px;
                    }
                    th {
                        background-color: #22c55e;
                        color: white;
                        padding: 12px;
                        text-align: left;
                        font-weight: bold;
                        font-size: 12px;
                    }
                    td {
                        padding: 10px;
                        border-bottom: 1px solid #e5e7eb;
                        font-size: 11px;
                    }
                    tr:nth-child(even) {
                        background-color: #f9fafb;
                    }
                    .footer {
                        margin-top: 30px;
                        text-align: center;
                        font-size: 10px;
                        color: #9ca3af;
                        padding-top: 20px;
                        border-top: 1px solid #e5e7eb;
                    }
                    .status-badge {
                        display: inline-block;
                        padding: 2px 8px;
                        border-radius: 12px;
                        font-size: 10px;
                        font-weight: 600;
                    }
                    .status-active {
                        background-color: #d1fae5;
                        color: #065f46;
                    }
                    .status-graduated {
                        background-color: #dbeafe;
                        color: #1e40af;
                    }
                    .status-retired {
                        background-color: #fef3c7;
                        color: #92400e;
                    }
                    .status-other {
                        background-color: #fee2e2;
                        color: #991b1b;
                    }
                </style>
            </head>
            <body>
                <div class="header">
                    <h1>Student and Faculty Management</h1>
                    <p>by Paredo and Plaza</p>
                </div>
                
                <div class="report-title">${reportTitle}</div>
                <div class="filter-info">Filters: ${filterInfo}</div>
                
                <table>
                    <thead>
                        <tr>
                            ${activeTab === 'students' ? `
                                <th>Student Number</th>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Course</th>
                                <th>Department</th>
                                <th>Year Level</th>
                                <th>Status</th>
                            ` : `
                                <th>Employee ID</th>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Position</th>
                                <th>Department</th>
                                <th>Status</th>
                            `}
                        </tr>
                    </thead>
                    <tbody>
                        ${data.map(item => {
                            if (activeTab === 'students') {
                                const statusClass = 
                                    item.status === 'active' ? 'status-active' :
                                    item.status === 'graduated' ? 'status-graduated' :
                                    'status-other';
                                return `
                                    <tr>
                                        <td>${item.student_number}</td>
                                        <td>${item.first_name} ${item.last_name}</td>
                                        <td>${item.email}</td>
                                        <td>${item.course?.name || ''}</td>
                                        <td>${item.department?.name || ''}</td>
                                        <td>${item.year_level}</td>
                                        <td><span class="status-badge ${statusClass}">${item.status}</span></td>
                                    </tr>
                                `;
                            } else {
                                const statusClass = 
                                    item.status === 'active' ? 'status-active' :
                                    item.status === 'retired' ? 'status-retired' :
                                    'status-other';
                                return `
                                    <tr>
                                        <td>${item.employee_id}</td>
                                        <td>${item.first_name} ${item.last_name}</td>
                                        <td>${item.email}</td>
                                        <td>${item.position}</td>
                                        <td>${item.department?.name || ''}</td>
                                        <td><span class="status-badge ${statusClass}">${item.status}</span></td>
                                    </tr>
                                `;
                            }
                        }).join('')}
                    </tbody>
                </table>
                
                <div class="footer">
                    Generated on ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}
                    <br>
                    Total Records: ${data.length}
                </div>
                
                <script>
                    window.onload = function() {
                        window.print();
                    }
                </script>
            </body>
            </html>
        `);
        printWindow.document.close();
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-12">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600 font-medium">Generating report...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Reports & Analytics</h1>
                    <p className="text-gray-600 mt-1">
                        Generate, print, and export detailed reports
                    </p>
                </div>
            </div>

            {/* Tabs */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-1">
                <nav className="flex space-x-2">
                    <button
                        onClick={() => {
                            setActiveTab('students');
                            setReportGenerated(false);
                            setStudentsReport([]);
                        }}
                        className={`${
                            activeTab === 'students'
                                ? 'bg-green-600 text-white'
                                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                        } flex-1 py-3 px-4 rounded-lg font-semibold text-sm transition-all duration-200`}
                    >
                        <div className="flex items-center justify-center gap-2">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                            </svg>
                            Students Report
                        </div>
                    </button>
                    <button
                        onClick={() => {
                            setActiveTab('faculty');
                            setReportGenerated(false);
                            setFacultyReport([]);
                        }}
                        className={`${
                            activeTab === 'faculty'
                                ? 'bg-green-600 text-white'
                                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                        } flex-1 py-3 px-4 rounded-lg font-semibold text-sm transition-all duration-200`}
                    >
                        <div className="flex items-center justify-center gap-2">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                            </svg>
                            Faculty Report
                        </div>
                    </button>
                </nav>
            </div>

            {/* Filters Section */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                    </svg>
                    Report Filters
                </h3>
                
                {activeTab === 'students' ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Department</label>
                            <select
                                value={filters.department_id}
                                onChange={(e) => setFilters({...filters, department_id: e.target.value})}
                                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all text-sm"
                            >
                                <option value="">All Departments</option>
                                {departments.map(dept => (
                                    <option key={dept.id} value={dept.id}>{dept.name}</option>
                                ))}
                            </select>
                        </div>
                        
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Course</label>
                            <select
                                value={filters.course_id}
                                onChange={(e) => setFilters({...filters, course_id: e.target.value})}
                                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all text-sm"
                            >
                                <option value="">All Courses</option>
                                {courses.map(course => (
                                    <option key={course.id} value={course.id}>{course.name}</option>
                                ))}
                            </select>
                        </div>
                        
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Academic Year</label>
                            <select
                                value={filters.academic_year_id}
                                onChange={(e) => setFilters({...filters, academic_year_id: e.target.value})}
                                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all text-sm"
                            >
                                <option value="">All Academic Years</option>
                                {academicYears.map(year => (
                                    <option key={year.id} value={year.id}>{year.year} - {year.semester}</option>
                                ))}
                            </select>
                        </div>
                        
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Year Level</label>
                            <select
                                value={filters.year_level}
                                onChange={(e) => setFilters({...filters, year_level: e.target.value})}
                                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all text-sm"
                            >
                                <option value="">All Year Levels</option>
                                <option value="1st Year">1st Year</option>
                                <option value="2nd Year">2nd Year</option>
                                <option value="3rd Year">3rd Year</option>
                                <option value="4th Year">4th Year</option>
                            </select>
                        </div>
                        
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                            <select
                                value={filters.status}
                                onChange={(e) => setFilters({...filters, status: e.target.value})}
                                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all text-sm"
                            >
                                <option value="">All Status</option>
                                <option value="active">Active</option>
                                <option value="graduated">Graduated</option>
                                <option value="dropped">Dropped</option>
                                <option value="transferred">Transferred</option>
                            </select>
                        </div>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Department</label>
                            <select
                                value={filters.department_id}
                                onChange={(e) => setFilters({...filters, department_id: e.target.value})}
                                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all text-sm"
                            >
                                <option value="">All Departments</option>
                                {departments.map(dept => (
                                    <option key={dept.id} value={dept.id}>{dept.name}</option>
                                ))}
                            </select>
                        </div>
                        
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Position</label>
                            <input
                                type="text"
                                value={filters.position}
                                onChange={(e) => setFilters({...filters, position: e.target.value})}
                                placeholder="Enter position..."
                                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all text-sm"
                            />
                        </div>
                        
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                            <select
                                value={filters.status}
                                onChange={(e) => setFilters({...filters, status: e.target.value})}
                                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all text-sm"
                            >
                                <option value="">All Status</option>
                                <option value="active">Active</option>
                                <option value="retired">Retired</option>
                                <option value="resigned">Resigned</option>
                            </select>
                        </div>
                    </div>
                )}
                
                <div className="mt-6 flex justify-center">
                    <button
                        onClick={generateReport}
                        disabled={loading}
                        className="flex items-center gap-2 bg-green-600 text-white px-8 py-3 rounded-lg shadow-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-semibold text-base transform hover:scale-105"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                        </svg>
                        Generate Report
                    </button>
                </div>
            </div>

            {/* Results Section */}
            {reportGenerated && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-100">
                    {/* Export Buttons */}
                    <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-green-50 to-emerald-50">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                            <div>
                                <h3 className="text-xl font-bold text-gray-900">
                                    {activeTab === 'students' ? 'Students Report' : 'Faculty Report'}
                                </h3>
                                <p className="text-sm text-gray-600 mt-1">
                                    Total Records: <span className="font-semibold text-green-600">
                                        {activeTab === 'students' ? studentsReport.length : facultyReport.length}
                                    </span>
                                </p>
                            </div>
                            
                            <div className="flex gap-3">
                                <button
                                    onClick={() => exportToCSV(
                                        activeTab === 'students' ? studentsReport : facultyReport,
                                        activeTab === 'students' ? 'students-report.csv' : 'faculty-report.csv'
                                    )}
                                    className="flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-lg shadow-sm hover:bg-blue-700 transition-all font-medium text-sm"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                    </svg>
                                    Export CSV
                                </button>
                                
                                <button
                                    onClick={exportToPDF}
                                    className="flex items-center gap-2 bg-red-600 text-white px-5 py-2.5 rounded-lg shadow-sm hover:bg-red-700 transition-all font-medium text-sm"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                                    </svg>
                                    Export PDF
                                </button>
                                
                                <button
                                    onClick={handlePrint}
                                    className="flex items-center gap-2 bg-purple-600 text-white px-5 py-2.5 rounded-lg shadow-sm hover:bg-purple-700 transition-all font-medium text-sm"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                                    </svg>
                                    Print
                                </button>
                            </div>
                        </div>
                    </div>
                    
                    {/* Report Data */}
                    <div className="p-6">
                        {activeTab === 'students' ? (
                            studentsReport.length === 0 ? (
                                <div className="text-center py-12">
                                    <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                    </svg>
                                    <h3 className="mt-2 text-sm font-medium text-gray-900">No students found</h3>
                                    <p className="mt-1 text-sm text-gray-500">Try adjusting your filters.</p>
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-gray-200">
                                        <thead className="bg-gray-50">
                                            <tr>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student#</th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Course</th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Department</th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Year Level</th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-gray-200">
                                            {studentsReport.map((student) => (
                                                <tr key={student.id} className="hover:bg-gray-50">
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{student.student_number}</td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{student.first_name} {student.last_name}</td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{student.email}</td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{student.course?.name || 'N/A'}</td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{student.department?.name || 'N/A'}</td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{student.year_level}</td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                                            student.status === 'active' ? 'bg-green-100 text-green-800' :
                                                            student.status === 'graduated' ? 'bg-blue-100 text-blue-800' :
                                                            'bg-red-100 text-red-800'
                                                        }`}>
                                                            {student.status}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )
                        ) : (
                            facultyReport.length === 0 ? (
                                <div className="text-center py-12">
                                    <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                    </svg>
                                    <h3 className="mt-2 text-sm font-medium text-gray-900">No faculty found</h3>
                                    <p className="mt-1 text-sm text-gray-500">Try adjusting your filters.</p>
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-gray-200">
                                        <thead className="bg-gray-50">
                                            <tr>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Employee ID</th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Position</th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Department</th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-gray-200">
                                            {facultyReport.map((faculty) => (
                                                <tr key={faculty.id} className="hover:bg-gray-50">
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{faculty.employee_id}</td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{faculty.first_name} {faculty.last_name}</td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{faculty.email}</td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{faculty.position}</td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{faculty.department?.name || 'N/A'}</td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                                            faculty.status === 'active' ? 'bg-green-100 text-green-800' :
                                                            faculty.status === 'retired' ? 'bg-yellow-100 text-yellow-800' :
                                                            'bg-red-100 text-red-800'
                                                        }`}>
                                                            {faculty.status}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default Reports;