/**
 * Type definitions for Bitwarden API
 */

export interface ShellResult {
  stdout: string;
  stderr: string;
}

export interface BitwardenTOTPResponse {
  code: string;
}

export interface ErrorResponse {
  error: string;
  message: string;
  statusCode: number;
}

export interface AppConfig {
  port: number;
  bitwardenCliPath: string;
  allowedOrigins: string[];
  nodeEnv: string;
  bwSession?: string;
}
