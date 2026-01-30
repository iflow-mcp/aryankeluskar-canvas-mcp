/**
 * Gradescope API integration
 * Compatible with Cloudflare Workers runtime (uses native fetch)
 * Handles real authentication, HTML parsing, and data extraction
 */

import * as cheerio from "cheerio";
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

const DEFAULT_GRADESCOPE_BASE_URL = "https://www.gradescope.com";

/**
 * Simple cookie manager for Workers runtime
 */
class CookieManager {
  private cookies: Map<string, string> = new Map();

  /**
   * Parse and store cookies from Set-Cookie header
   */
  setCookiesFromHeaders(headers: Headers): void {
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
  getCookieString(): string {
    const entries: string[] = [];
    for (const [name, value] of this.cookies.entries()) {
      entries.push(`${name}=${value}`);
    }
    return entries.join("; ");
  }

  /**
   * Clear all cookies
   */
  clear(): void {
    this.cookies.clear();
  }
}