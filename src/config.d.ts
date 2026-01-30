/**
 * Configuration management for Canvas MCP
 * Compatible with Cloudflare Workers runtime and Smithery
 *
 * Smithery automatically reads config from query params matching field names
 * See: https://smithery.ai/docs/build/session-config
 */
import { z } from "zod";
export declare const configSchema: z.ZodObject<{
    canvasApiKey: z.ZodString;
    canvasBaseUrl: z.ZodDefault<z.ZodString>;
    gradescopeEmail: z.ZodOptional<z.ZodString>;
    gradescopePassword: z.ZodOptional<z.ZodString>;
    debug: z.ZodDefault<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    canvasApiKey: string;
    canvasBaseUrl: string;
    debug: boolean;
    gradescopeEmail?: string | undefined;
    gradescopePassword?: string | undefined;
}, {
    canvasApiKey: string;
    canvasBaseUrl?: string | undefined;
    gradescopeEmail?: string | undefined;
    gradescopePassword?: string | undefined;
    debug?: boolean | undefined;
}>;
export type Config = z.infer<typeof configSchema>;
/**
 * Logger utility with debug mode support
 * Compatible with Cloudflare Workers
 */
export declare class Logger {
    private debugMode;
    constructor(debug?: boolean);
    log(...args: any[]): void;
    error(...args: any[]): void;
    debug(...args: any[]): void;
    warn(...args: any[]): void;
}
//# sourceMappingURL=config.d.ts.map