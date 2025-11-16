<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Student;
use App\Models\Faculty;
use App\Models\Course;
use App\Models\Department;
use Illuminate\Http\Request;

class ReportsController extends Controller
{
    /**
     * Get students report filtered by course
     */
    public function studentsByCourse(Request $request)
    {
        try {
            $query = Student::with(['course', 'department', 'academicYear'])
                ->notArchived()
                ->orderBy('last_name', 'asc')
                ->orderBy('first_name', 'asc');

            // Filter by course if provided
            if ($request->has('course_id') && $request->course_id != '') {
                $query->where('course_id', $request->course_id);
            }

            // Filter by department if provided
            if ($request->has('department_id') && $request->department_id != '') {
                $query->where('department_id', $request->department_id);
            }

            // Filter by academic year if provided
            if ($request->has('academic_year_id') && $request->academic_year_id != '') {
                $query->where('academic_year_id', $request->academic_year_id);
            }

            // Filter by year level if provided
            if ($request->has('year_level') && $request->year_level != '') {
                $query->where('year_level', $request->year_level);
            }

            // Filter by status if provided
            if ($request->has('status') && $request->status != '') {
                $query->where('status', $request->status);
            }

            $students = $query->get();

            return response()->json([
                'success' => true,
                'students' => $students,
                'total' => $students->count(),
                'filters' => [
                    'course_id' => $request->course_id ?? null,
                    'department_id' => $request->department_id ?? null,
                    'academic_year_id' => $request->academic_year_id ?? null,
                    'year_level' => $request->year_level ?? null,
                    'status' => $request->status ?? null
                ]
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error fetching students report',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get faculty report filtered by department
     */
    public function facultyByDepartment(Request $request)
    {
        try {
            $query = Faculty::with('department')
                ->notArchived()
                ->orderBy('last_name', 'asc')
                ->orderBy('first_name', 'asc');

            // Filter by department if provided
            if ($request->has('department_id') && $request->department_id != '') {
                $query->where('department_id', $request->department_id);
            }

            // Filter by position if provided
            if ($request->has('position') && $request->position != '') {
                $query->where('position', $request->position);
            }

            // Filter by status if provided
            if ($request->has('status') && $request->status != '') {
                $query->where('status', $request->status);
            }

            $faculty = $query->get();

            return response()->json([
                'success' => true,
                'faculty' => $faculty,
                'total' => $faculty->count(),
                'filters' => [
                    'department_id' => $request->department_id ?? null,
                    'position' => $request->position ?? null,
                    'status' => $request->status ?? null
                ]
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error fetching faculty report',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get summary statistics for dashboard
     */
    public function getSummary()
    {
        try {
            $totalStudents = Student::notArchived()->count();
            $totalFaculty = Faculty::notArchived()->count();
            $totalCourses = Course::notArchived()->count();
            $totalDepartments = Department::notArchived()->count();

            $studentsByStatus = Student::notArchived()
                ->selectRaw('status, COUNT(*) as count')
                ->groupBy('status')
                ->pluck('count', 'status');

            $facultyByStatus = Faculty::notArchived()
                ->selectRaw('status, COUNT(*) as count')
                ->groupBy('status')
                ->pluck('count', 'status');

            $studentsByCourse = Course::notArchived()
                ->with(['students' => function($query) {
                    $query->notArchived();
                }])
                ->get()
                ->map(function($course) {
                    return [
                        'course_name' => $course->name,
                        'course_code' => $course->code,
                        'student_count' => $course->students->count()
                    ];
                });

            $facultyByDepartment = Department::notArchived()
                ->with(['faculty' => function($query) {
                    $query->notArchived();
                }])
                ->get()
                ->map(function($department) {
                    return [
                        'department_name' => $department->name,
                        'department_code' => $department->code,
                        'faculty_count' => $department->faculty->count()
                    ];
                });

            return response()->json([
                'success' => true,
                'summary' => [
                    'totals' => [
                        'students' => $totalStudents,
                        'faculty' => $totalFaculty,
                        'courses' => $totalCourses,
                        'departments' => $totalDepartments
                    ],
                    'students_by_status' => $studentsByStatus,
                    'faculty_by_status' => $facultyByStatus,
                    'students_by_course' => $studentsByCourse,
                    'faculty_by_department' => $facultyByDepartment
                ]
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error fetching summary',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}
