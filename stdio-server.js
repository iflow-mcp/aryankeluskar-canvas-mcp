#!/usr/bin/env node
/**
 * Canvas MCP - Stdio Entry Point
 *
 * This is a stdio-compatible wrapper for the Canvas MCP server
 * Allows the Cloudflare Workers MCP server to work via stdio protocol
 */
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { ListToolsRequestSchema, CallToolRequestSchema, } from "@modelcontextprotocol/sdk/types.js";
import { CanvasApi } from "./src/canvas-api.js";
import { GradescopeApi } from "./src/gradescope-api.js";
import { WorkerCache } from "./src/cache.js";
import { Logger } from "./src/config.js";
// Get configuration from environment variables
const config = {
    canvasApiKey: process.env.CANVAS_API_KEY || "",
    canvasBaseUrl: process.env.CANVAS_BASE_URL || "https://canvas.asu.edu",
    gradescopeEmail: process.env.GRADESCOPE_EMAIL,
    gradescopePassword: process.env.GRADESCOPE_PASSWORD,
    debug: process.env.DEBUG === "true",
};
function createTools(config) {
    const logger = new Logger(config.debug);
    const cache = new WorkerCache();
    const canvasApi = new CanvasApi({
        apiKey: config.canvasApiKey,
        baseUrl: config.canvasBaseUrl,
        logger,
        cache,
    });
    const hasCanvasConfig = Boolean(config.canvasApiKey);
    let gradescopeApi = null;
    if (config.gradescopeEmail && config.gradescopePassword) {
        gradescopeApi = new GradescopeApi({
            email: config.gradescopeEmail,
            password: config.gradescopePassword,
            logger,
            cache,
        });
    }
    const tools = [
        {
            name: "get_courses",
            description: "Retrieve all available Canvas courses for the current user. Returns a dictionary mapping course names to their corresponding IDs.",
            inputSchema: { type: "object", properties: {}, required: [] },
            annotations: {
                title: "Get Canvas Courses",
                readOnlyHint: true,
                destructiveHint: false,
                idempotentHint: true,
                openWorldHint: false,
            },
            handler: async () => {
                if (!hasCanvasConfig) {
                    return { content: [{ type: "text", text: "Canvas is not configured. Set CANVAS_API_KEY to enable Canvas tools." }] };
                }
                const courses = await canvasApi.getCourses();
                return { content: [{ type: "text", text: courses ? JSON.stringify(courses, null, 2) : "Failed to retrieve courses" }] };
            },
        },
        {
            name: "get_modules",
            description: "Retrieve all modules within a specific Canvas course.",
            inputSchema: {
                type: "object",
                properties: {
                    course_id: {
                        type: "string",
                        description: "The unique identifier for the Canvas course. Can be found in the course URL or via get_courses."
                    }
                },
                required: ["course_id"],
            },
            annotations: {
                title: "Get Course Modules",
                readOnlyHint: true,
                destructiveHint: false,
                idempotentHint: true,
                openWorldHint: false,
            },
            handler: async ({ course_id }) => {
                if (!hasCanvasConfig) {
                    return { content: [{ type: "text", text: "Canvas is not configured." }] };
                }
                const modules = await canvasApi.getModules(course_id);
                return { content: [{ type: "text", text: modules ? JSON.stringify(modules, null, 2) : "Failed to retrieve modules" }] };
            },
        },
        {
            name: "get_module_items",
            description: "Retrieve all items within a specific module in a Canvas course.",
            inputSchema: {
                type: "object",
                properties: {
                    course_id: {
                        type: "string",
                        description: "The unique identifier for the Canvas course. Can be found in the course URL or via get_courses."
                    },
                    module_id: {
                        type: "string",
                        description: "The unique identifier for the module within the course. Can be found via get_modules."
                    },
                },
                required: ["course_id", "module_id"],
            },
            annotations: {
                title: "Get Module Items",
                readOnlyHint: true,
                destructiveHint: false,
                idempotentHint: true,
                openWorldHint: false,
            },
            handler: async ({ course_id, module_id }) => {
                if (!hasCanvasConfig) {
                    return { content: [{ type: "text", text: "Canvas is not configured." }] };
                }
                const items = await canvasApi.getModuleItems(course_id, module_id);
                return { content: [{ type: "text", text: items ? JSON.stringify(items, null, 2) : "Failed to retrieve module items" }] };
            },
        },
        {
            name: "get_file_url",
            description: "Get the direct download URL for a file stored in Canvas.",
            inputSchema: {
                type: "object",
                properties: {
                    course_id: {
                        type: "string",
                        description: "The unique identifier for the Canvas course. Can be found in the course URL or via get_courses."
                    },
                    file_id: {
                        type: "string",
                        description: "The unique identifier for the file. Can be found in module items or file listings."
                    },
                },
                required: ["course_id", "file_id"],
            },
            annotations: {
                title: "Get File Download URL",
                readOnlyHint: true,
                destructiveHint: false,
                idempotentHint: true,
                openWorldHint: false,
            },
            handler: async ({ course_id, file_id }) => {
                if (!hasCanvasConfig) {
                    return { content: [{ type: "text", text: "Canvas is not configured." }] };
                }
                const url = await canvasApi.getFileUrl(course_id, file_id);
                return { content: [{ type: "text", text: url || "Failed to retrieve file URL" }] };
            },
        },
        {
            name: "get_course_assignments",
            description: "Retrieve all assignments for a specific Canvas course.",
            inputSchema: {
                type: "object",
                properties: {
                    course_id: {
                        type: "string",
                        description: "The unique identifier for the Canvas course. Can be found in the course URL or via get_courses."
                    },
                    bucket: {
                        type: "string",
                        description: "Optional filter for assignment status. Valid values: past, overdue, undated, ungraded, unsubmitted, upcoming, future."
                    },
                },
                required: ["course_id"],
            },
            annotations: {
                title: "Get Course Assignments",
                readOnlyHint: true,
                destructiveHint: false,
                idempotentHint: true,
                openWorldHint: false,
            },
            handler: async ({ course_id, bucket }) => {
                if (!hasCanvasConfig) {
                    return { content: [{ type: "text", text: "Canvas is not configured." }] };
                }
                const assignments = await canvasApi.getCourseAssignments(course_id, bucket);
                return { content: [{ type: "text", text: assignments ? JSON.stringify(assignments, null, 2) : "Failed to retrieve assignments" }] };
            },
        },
        {
            name: "get_assignments_by_course_name",
            description: "Retrieve all assignments for a Canvas course using its name.",
            inputSchema: {
                type: "object",
                properties: {
                    course_name: {
                        type: "string",
                        description: "The name of the course to search for. Partial matches are supported (e.g., 'Biology' will match 'Introduction to Biology')."
                    },
                    bucket: {
                        type: "string",
                        description: "Optional filter for assignment status. Valid values: past, overdue, undated, ungraded, unsubmitted, upcoming, future."
                    },
                },
                required: ["course_name"],
            },
            annotations: {
                title: "Get Assignments by Course Name",
                readOnlyHint: true,
                destructiveHint: false,
                idempotentHint: true,
                openWorldHint: false,
            },
            handler: async ({ course_name, bucket }) => {
                if (!hasCanvasConfig) {
                    return { content: [{ type: "text", text: "Canvas is not configured." }] };
                }
                const assignments = await canvasApi.getAssignmentsByCourseName(course_name, bucket);
                return { content: [{ type: "text", text: assignments ? JSON.stringify(assignments, null, 2) : "Failed to retrieve assignments" }] };
            },
        },
        {
            name: "get_canvas_courses",
            description: "Alias for get_courses - retrieve all Canvas courses.",
            inputSchema: { type: "object", properties: {}, required: [] },
            annotations: {
                title: "Get Canvas Courses (Alias)",
                readOnlyHint: true,
                destructiveHint: false,
                idempotentHint: true,
                openWorldHint: false,
            },
            handler: async () => {
                if (!hasCanvasConfig) {
                    return { content: [{ type: "text", text: "Canvas is not configured." }] };
                }
                const courses = await canvasApi.getCourses();
                return { content: [{ type: "text", text: courses ? JSON.stringify(courses, null, 2) : "Failed to retrieve courses" }] };
            },
        },
        {
            name: "get_cache_stats",
            description: "Get cache statistics for debugging.",
            inputSchema: { type: "object", properties: {}, required: [] },
            annotations: {
                title: "Get Cache Statistics",
                readOnlyHint: true,
                destructiveHint: false,
                idempotentHint: true,
                openWorldHint: false,
            },
            handler: async () => {
                const stats = cache.getStats();
                return { content: [{ type: "text", text: JSON.stringify(stats, null, 2) }] };
            },
        },
        {
            name: "clear_cache",
            description: "Clear all cached data.",
            inputSchema: { type: "object", properties: {}, required: [] },
            annotations: {
                title: "Clear Cache",
                readOnlyHint: false,
                destructiveHint: true,
                idempotentHint: true,
                openWorldHint: false,
            },
            handler: async () => {
                cache.clear();
                return { content: [{ type: "text", text: "Cache cleared successfully" }] };
            },
        },
    ];
    // Add Gradescope tools if configured
    if (gradescopeApi) {
        const gsApi = gradescopeApi;
        tools.push({
            name: "get_gradescope_courses",
            description: "Retrieve all Gradescope courses for the current user.",
            inputSchema: { type: "object", properties: {}, required: [] },
            annotations: {
                title: "Get Gradescope Courses",
                readOnlyHint: true,
                destructiveHint: false,
                idempotentHint: true,
                openWorldHint: false,
            },
            handler: async () => {
                const courses = await gsApi.getGradescopeCourses();
                return { content: [{ type: "text", text: courses ? JSON.stringify(courses, null, 2) : "Failed to retrieve Gradescope courses" }] };
            },
        }, {
            name: "get_gradescope_course_by_name",
            description: "Find a Gradescope course by name.",
            inputSchema: {
                type: "object",
                properties: {
                    course_name: {
                        type: "string",
                        description: "The name of the Gradescope course to search for. Partial matches are supported."
                    }
                },
                required: ["course_name"],
            },
            annotations: {
                title: "Find Gradescope Course by Name",
                readOnlyHint: true,
                destructiveHint: false,
                idempotentHint: true,
                openWorldHint: false,
            },
            handler: async ({ course_name }) => {
                const course = await gsApi.getGradescopeCourseByName(course_name);
                return { content: [{ type: "text", text: course ? JSON.stringify(course, null, 2) : "Course not found" }] };
            },
        }, {
            name: "get_gradescope_assignments",
            description: "Retrieve all assignments for a Gradescope course.",
            inputSchema: {
                type: "object",
                properties: {
                    course_id: {
                        type: "string",
                        description: "The unique identifier for the Gradescope course. Can be found via get_gradescope_courses or get_gradescope_course_by_name."
                    }
                },
                required: ["course_id"],
            },
            annotations: {
                title: "Get Gradescope Assignments",
                readOnlyHint: true,
                destructiveHint: false,
                idempotentHint: true,
                openWorldHint: false,
            },
            handler: async ({ course_id }) => {
                const assignments = await gsApi.getGradescopeAssignments(course_id);
                return { content: [{ type: "text", text: assignments ? JSON.stringify(assignments, null, 2) : "Failed to retrieve assignments" }] };
            },
        }, {
            name: "get_gradescope_assignment_by_name",
            description: "Find a Gradescope assignment by name.",
            inputSchema: {
                type: "object",
                properties: {
                    course_id: {
                        type: "string",
                        description: "The unique identifier for the Gradescope course. Can be found via get_gradescope_courses or get_gradescope_course_by_name."
                    },
                    assignment_name: {
                        type: "string",
                        description: "The name of the assignment to search for. Partial matches are supported."
                    },
                },
                required: ["course_id", "assignment_name"],
            },
            annotations: {
                title: "Find Gradescope Assignment by Name",
                readOnlyHint: true,
                destructiveHint: false,
                idempotentHint: true,
                openWorldHint: false,
            },
            handler: async ({ course_id, assignment_name }) => {
                const assignment = await gsApi.getGradescopeAssignmentByName(course_id, assignment_name);
                return { content: [{ type: "text", text: assignment ? JSON.stringify(assignment, null, 2) : "Assignment not found" }] };
            },
        });
    }
    logger.log(`Canvas MCP Server: ${tools.length} tools available`);
    return tools;
}
async function main() {
    const server = new Server({
        name: "Canvas MCP Stdio Server",
        version: "1.1.0",
    }, {
        capabilities: {
            tools: {},
        },
    });
    const tools = createTools(config);
    server.setRequestHandler(ListToolsRequestSchema, async () => {
        return {
            tools: tools.map((t) => ({
                name: t.name,
                description: t.description,
                inputSchema: t.inputSchema,
                annotations: t.annotations,
            })),
        };
    });
    server.setRequestHandler(CallToolRequestSchema, async (request) => {
        const toolName = request.params.name;
        const toolArgs = request.params.arguments || {};
        const tool = tools.find((t) => t.name === toolName);
        if (!tool) {
            throw new Error(`Unknown tool: ${toolName}`);
        }
        return await tool.handler(toolArgs);
    });
    // Start stdio communication
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error("Canvas MCP Stdio Server running...");
}
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
main().catch((error) => {
    console.error("Fatal error in main():", error);
    process.exit(1);
});
//# sourceMappingURL=stdio-server.js.map