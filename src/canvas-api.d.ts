/**
 * Canvas LMS API integration
 * Compatible with Cloudflare Workers runtime (uses native fetch)
 */
import { WorkerCache } from "./cache.js";
import { Logger } from "./config.js";
interface CanvasApiConfig {
    apiKey: string;
    baseUrl: string;
    logger: Logger;
    cache: WorkerCache;
}
interface Course {
    id: number;
    name: string;
    course_code?: string;
    workflow_state?: string;
}
interface Module {
    id: number;
    name: string;
    position?: number;
    unlock_at?: string;
    require_sequential_progress?: boolean;
    publish_final_grade?: boolean;
    prerequisite_module_ids?: number[];
    state?: string;
    completed_at?: string;
    items_count?: number;
    items_url?: string;
}
interface ModuleItem {
    id: number;
    title: string;
    position?: number;
    indent?: number;
    type?: string;
    module_id?: number;
    html_url?: string;
    content_id?: number;
    page_url?: string;
    external_url?: string;
    new_tab?: boolean;
    completion_requirement?: any;
    published?: boolean;
    file_url?: string;
    file_meta?: {
        display_name?: string;
        filename?: string;
        size?: number;
        content_type?: string;
    };
    file_content_text?: string;
    file_content_base64?: string;
    file_content_type?: string;
    file_content_size?: number;
    file_content_truncated?: boolean;
    is_public_link?: boolean;
}
interface Assignment {
    id: number;
    name: string;
    description?: string;
    due_at?: string;
    has_submitted_submissions?: boolean;
    points_possible?: number;
    submission_types?: string[];
    workflow_state?: string;
}
interface FileData {
    id: number;
    display_name?: string;
    filename?: string;
    size?: number;
    "content-type"?: string;
    content_type?: string;
    url?: string;
    download_url?: string;
}
export declare class CanvasApi {
    private config;
    constructor(config: CanvasApiConfig);
    /**
     * Make a GET request to Canvas API with authentication
     */
    private makeRequest;
    /**
     * Get all available Canvas courses for the current user
     */
    getCourses(): Promise<Record<string, number> | null>;
    /**
     * Get all modules within a specific Canvas course
     */
    getModules(courseId: string | number): Promise<Module[] | null>;
    /**
     * Get all items within a specific module, with file content enrichment
     */
    getModuleItems(courseId: string | number, moduleId: string | number): Promise<ModuleItem[] | null>;
    /**
     * Enrich file-type module items with download URLs and content
     */
    private enrichFileItems;
    /**
     * Download and process file content for module items
     * For PDFs, provides public links instead of downloading content
     */
    private downloadFileContent;
    /**
     * Get direct download URL for a file stored in Canvas
     */
    getFileUrl(courseId: string | number, fileId: string | number): Promise<string | null>;
    /**
     * Get all assignments for a specific Canvas course
     */
    getCourseAssignments(courseId: string | number, bucket?: string): Promise<Assignment[] | null>;
    /**
     * Get assignments for a Canvas course using its name rather than ID
     */
    getAssignmentsByCourseName(courseName: string, bucket?: string): Promise<Assignment[] | null>;
}
export type { Course, Module, ModuleItem, Assignment, FileData, CanvasApiConfig };
//# sourceMappingURL=canvas-api.d.ts.map