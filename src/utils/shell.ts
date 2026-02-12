import { exec } from 'node:child_process';
import { promisify } from 'node:util';
import type { ShellResult } from '../types.js';

const execAsync = promisify(exec);

/**
 * Sanitize domain input to prevent command injection
 * Only allows alphanumeric characters, dots, and hyphens
 */
export function sanitizeDomain(domain: string): string {
  const sanitized = domain.replace(/[^a-zA-Z0-9.-]/g, '');

  if (sanitized !== domain) {
    throw new Error('Invalid domain format: contains illegal characters');
  }

  if (sanitized.length === 0) {
    throw new Error('Invalid domain: cannot be empty after sanitization');
  }

  return sanitized;
}

/**
 * Execute shell command with security improvements
 *
 * @param cmd - Command to execute
 * @param options - Execution options
 * @returns Promise with stdout and stderr
 */
export async function executeShellCommand(
  cmd: string,
  options: {
    timeout?: number;
    maxBuffer?: number;
    env?: Record<string, string>;
  } = {}
): Promise<ShellResult> {
  const { timeout = 10000, maxBuffer = 1024 * 1024, env } = options;

  try {
    const { stdout, stderr } = await execAsync(cmd, {
      timeout,
      maxBuffer,
      shell: '/bin/sh',
      env: env ? { ...process.env, ...env } : process.env,
    });

    return {
      stdout: stdout.trim(),
      stderr: stderr.trim(),
    };
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Shell command failed: ${error.message}`);
    }
    throw error;
  }
}

/**
 * Extract domain from origin header
 * Extracts the last two parts (e.g., example.com from https://subdomain.example.com)
 */
export function extractDomain(origin: string): string {
  const match = origin.match(/(\w+\.\w+)$/);

  if (!match || !match[0]) {
    throw new Error('Could not extract domain from origin');
  }

  return match[0];
}
