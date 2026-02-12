import type { AppConfig } from './types.js';

/**
 * Parse allowed origins from comma-separated environment variable
 */
function parseAllowedOrigins(origins?: string): string[] {
  if (!origins) {
    return [];
  }
  return origins.split(',').map((origin) => origin.trim());
}

/**
 * Validate configuration on startup
 */
function validateConfig(config: AppConfig): void {
  if (!config.bitwardenCliPath) {
    throw new Error('BITWARDEN_CLI_PATH must be set');
  }

  if (config.port < 1 || config.port > 65535) {
    throw new Error('PORT must be between 1 and 65535');
  }
}

/**
 * Application configuration with environment variable support
 */
export const config: AppConfig = {
  port: parseInt(process.env.PORT || '80', 10),
  bitwardenCliPath: process.env.BITWARDEN_CLI_PATH || '/Users/ondrej.maxa/.local/bin/bw',
  allowedOrigins: parseAllowedOrigins(process.env.ALLOWED_ORIGINS),
  nodeEnv: process.env.NODE_ENV || 'development',
  bwSession: process.env.BW_SESSION,
};

// Validate configuration on module load
validateConfig(config);
