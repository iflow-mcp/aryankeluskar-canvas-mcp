/**
 * Canvas MCP - Cloudflare Workers Entry Point
 * Remote MCP server for Canvas LMS and Gradescope
 * Uses Streamable HTTP transport
 */
export interface Env {
    CANVAS_API_KEY?: string;
    CANVAS_BASE_URL?: string;
    GRADESCOPE_EMAIL?: string;
    GRADESCOPE_PASSWORD?: string;
    DEBUG?: string;
}
declare const _default: {
    fetch(request: Request, env: Env, ctx: {
        waitUntil: (promise: Promise<any>) => void;
    }): Promise<Response>;
};
export default _default;
//# sourceMappingURL=worker.d.ts.map