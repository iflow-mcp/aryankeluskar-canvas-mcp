/**
 * Gradescope API integration
 * Compatible with Cloudflare Workers runtime (uses native fetch)
 * Handles real authentication, HTML parsing, and data extraction
 */
const DEFAULT_GRADESCOPE_BASE_URL = "https://www.gradescope.com";
/**
 * Simple cookie manager for Workers runtime
 */
class CookieManager {
    cookies = new Map();
    /**
     * Parse and store cookies from Set-Cookie header
     */
    setCookiesFromHeaders(headers) {
        const setCookieHeader = headers.get('set-cookie') || '';
        const setCookieHeaders = setCookieHeader.split(', ').filter(c => c.trim());
        for (const cookie of setCookieHeaders) {
            const parts = cookie.split(";")[0].split("=");
            if (parts.length >= 2) {
                const name = parts[0].trim();
                const value = parts.slice(1).join("=").trim();
                this.cookies.set(name, value);
            }
        }
    }
    /**
     * Get cookie string for request header
     */
    getCookieString() {
        const entries = [];
        for (const [name, value] of this.cookies.entries()) {
            entries.push(`${name}=${value}`);
        }
        return entries.join("; ");
    }
    /**
     * Clear all cookies
     */
    clear() {
        this.cookies.clear();
    }
}
export {};
//# sourceMappingURL=gradescope-api-fixed.js.map