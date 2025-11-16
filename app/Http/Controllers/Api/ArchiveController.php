<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Student;
use App\Models\Faculty;
use App\Models\Course;
use App\Models\Department;
use App\Models\AcademicYear;
use Illuminate\Http\Request;

class ArchiveController extends Controller
{
    /**
     * Get all archived items
     */
    public function index()
    {
        $archived = [
            'students' => Student::archived()->with(['course', 'department', 'academicYear'])->get()->map(function($student) {
                return [
                    'id' => $student->id,
                    'type' => 'student',
                    'student_number' => $student->student_number,
                    'name' => $student->full_name,
                    'email' => $student->email,
                    'course' => $student->course ? $student->course->name : 'N/A',
                    'department' => $student->department ? $student->department->name : 'N/A',
                    'year_level' => $student->year_level,
                    'archived_at' => $student->updated_at,
                ];
            }),
            'faculty' => Faculty::archived()->with('department')->get()->map(function($faculty) {
                return [
                    'id' => $faculty->id,
                    'type' => 'faculty',
                    'employee_id' => $faculty->employee_id,
                    'name' => $faculty->full_name,
                    'email' => $faculty->email,
                    'position' => $faculty->position,
                    'department' => $faculty->department ? $faculty->department->name : 'N/A',
                    'archived_at' => $faculty->updated_at,
                ];
            }),
            'courses' => Course::archived()->with('department')->get()->map(function($course) {
                return [
                    'id' => $course->id,
                    'type' => 'course',
                    'name' => $course->name,
                    'code' => $course->code,
                    'description' => $course->description,
                    'department' => $course->department ? $course->department->name : 'N/A',
                    'archived_at' => $course->updated_at,
                ];
            }),
            'departments' => Department::archived()->get()->map(function($department) {
                return [
                    'id' => $department->id,
                    'type' => 'department',
                    'name' => $department->name,
                    'code' => $department->code,
                    'description' => $department->description,
                    'archived_at' => $department->updated_at,
                ];
            }),
            'academic_years' => AcademicYear::archived()->get()->map(function($year) {
                return [
                    'id' => $year->id,
                    'type' => 'academic_year',
                    'year' => $year->year,
                    'semester' => $year->semester,
                    'start_date' => $year->start_date,
                    'end_date' => $year->end_date,
                    'archived_at' => $year->updated_at,
                ];
            }),
        ];

        return response()->json($archived);
    }

    /**
     * Archive a student
     */
    public function archiveStudent($id)
    {
        try {
            $student = Student::findOrFail($id);
            $student->update(['is_archived' => true]);
            
            return response()->json([
                'message' => 'Student archived successfully',
                'id' => $id
            ]);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    /**
     * Restore a student
     */
    public function restoreStudent($id)
    {
        try {
            $student = Student::findOrFail($id);
            $student->update(['is_archived' => false]);
            
            return response()->json([
                'message' => 'Student restored successfully',
                'id' => $id
            ]);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    /**
     * Archive a faculty member
     */
    public function archiveFaculty($id)
    {
        try {
            $faculty = Faculty::findOrFail($id);
            $faculty->update(['is_archived' => true]);
            
            return response()->json([
                'message' => 'Faculty archived successfully',
                'id' => $id
            ]);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    /**
     * Restore a faculty member
     */
    public function restoreFaculty($id)
    {
        try {
            $faculty = Faculty::findOrFail($id);
            $faculty->update(['is_archived' => false]);
            
            return response()->json([
                'message' => 'Faculty restored successfully',
                'id' => $id
            ]);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    /**
     * Archive a course
     */
    public function archiveCourse($id)
    {
        try {
            $course = Course::findOrFail($id);
            $course->update(['is_archived' => true]);
            
            return response()->json([
                'message' => 'Course archived successfully',
                'id' => $id
            ]);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    /**
     * Restore a course
     */
    public function restoreCourse($id)
    {
        try {
            $course = Course::findOrFail($id);
            $course->update(['is_archived' => false]);
            
            return response()->json([
                'message' => 'Course restored successfully',
                'id' => $id
            ]);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    /**
     * Archive a department
     */
    public function archiveDepartment($id)
    {
        try {
            $department = Department::findOrFail($id);
            $department->update(['is_archived' => true]);
            
            return response()->json([
                'message' => 'Department archived successfully',
                'id' => $id
            ]);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    /**
     * Restore a department
     */
    public function restoreDepartment($id)
    {
        try {
            $department = Department::findOrFail($id);
            $department->update(['is_archived' => false]);
            
            return response()->json([
                'message' => 'Department restored successfully',
                'id' => $id
            ]);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    /**
     * Archive an academic year
     */
    public function archiveAcademicYear($id)
    {
        try {
            $academicYear = AcademicYear::findOrFail($id);
            $academicYear->update(['is_archived' => true]);
            
            return response()->json([
                'message' => 'Academic year archived successfully',
                'id' => $id
            ]);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    /**
     * Restore an academic year
     */
    public function restoreAcademicYear($id)
    {
        try {
            $academicYear = AcademicYear::findOrFail($id);
            $academicYear->update(['is_archived' => false]);
            
            return response()->json([
                'message' => 'Academic year restored successfully',
                'id' => $id
            ]);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }
}

