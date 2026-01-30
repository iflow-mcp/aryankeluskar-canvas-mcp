/**
 * Gradescope API integration
 * Compatible with Cloudflare Workers runtime (uses native fetch)
 * Handles real authentication, HTML parsing, and data extraction
 */
import { WorkerCache } from "./cache.js";
import { Logger } from "./config.js";
interface GradescopeConfig {
    email: string;
    password: string;
    logger: Logger;
    cache: WorkerCache;
}
interface GradescopeCourse {
    id: string;
    name: string;
    full_name: string;
    semester: string;
    year: string;
    num_grades_published: string | null;
    num_assignments: string;
}
interface GradescopeAssignment {
    assignment_id: string;
    name: string;
    release_date: Date | null;
    due_date: Date | null;
    late_due_date: Date | null;
    submissions_status: string | null;
    grade: number | null;
    max_grade: number | null;
}
interface GradescopeMember {
    full_name: string;
    first_name: string;
    last_name: string;
    sid: string;
    email: string;
    role: string;
    user_id: string | null;
    num_submissions: number;
    sections: string;
    course_id: string;
}
interface GradescopeQueryAnalysis {
    type: "get_courses" | "get_assignments" | "get_submission" | null;
    course_id?: string;
    course_name?: string;
    assignment_id?: string;
    assignment_name?: string;
    student_email?: string;
    confidence: number;
}
export declare class GradescopeApi {
    private config;
    private cookieManager;
    private isAuthenticated;
    private csrfToken;
    constructor(config: GradescopeConfig);
    /**
     * Authenticate with Gradescope using real login flow
     */
    private authenticate;
    /**
     * Get authenticity token from homepage and initialize session
     */
    private getAuthTokenAndInitSession;
    /**
     * Login with credentials and auth token
     */
    private loginWithCredentials;
    /**
     * Extract CSRF token from account page after successful login
     */
    private extractCSRFToken;
    /**
     * Make authenticated request to Gradescope
     */
    private makeAuthenticatedRequest;
    /**
     * Get all courses from Gradescope
     */
    getGradescopeCourses(): Promise<Record<string, Record<string, GradescopeCourse>> | null>;
    /**
     * Parse courses from HTML
     */
    private parseCoursesFromHTML;
    /**
     * Get a course from Gradescope by name
     */
    getGradescopeCourseByName(courseName: string): Promise<GradescopeCourse | null>;
    /**
     * Get all assignments for a course
     */
    getGradescopeAssignments(courseId: string): Promise<GradescopeAssignment[] | null>;
    /**
     * Parse assignments from instructor view
     */
    private parseAssignmentsInstructorView;
    /**
     * Parse assignments from student view
     */
    private parseAssignmentsStudentView;
    /**
     * Get an assignment by name within a course
     */
    getGradescopeAssignmentByName(courseId: string, assignmentName: string): Promise<GradescopeAssignment | null>;
    /**
     * Analyze a natural language query to determine what Gradescope information is being requested
     */
    analyzeGradescopeQuery(query: string): GradescopeQueryAnalysis;
    /**
     * Search for information across Gradescope using natural language queries
     */
    searchGradescope(query: string): Promise<any>;
}
export type { GradescopeConfig, GradescopeCourse, GradescopeAssignment, GradescopeMember, GradescopeQueryAnalysis, };
//# sourceMappingURL=gradescope-api.d.ts.map