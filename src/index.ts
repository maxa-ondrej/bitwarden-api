import express, { type NextFunction, type Request, type Response } from 'express';
import { config } from './config.js';
import type { ErrorResponse } from './types.js';
import { executeShellCommand, extractDomain, sanitizeDomain } from './utils/shell.js';

const app = express();

/**
 * CORS middleware
 */
function corsMiddleware(req: Request, res: Response, next: NextFunction): void {
  // Skip CORS check for health endpoint
  if (req.path === '/health') {
    next();
    return;
  }

  const origin = req.headers.origin;

  if (!origin) {
    res.status(400).json({
      error: 'Bad Request',
      message: 'Origin header is required',
      statusCode: 400,
    } satisfies ErrorResponse);
    return;
  }

  // If ALLOWED_ORIGINS is configured, validate against it
  if (config.allowedOrigins.length > 0 && !config.allowedOrigins.includes(origin)) {
    res.status(403).json({
      error: 'Forbidden',
      message: 'Origin not allowed',
      statusCode: 403,
    } satisfies ErrorResponse);
    return;
  }

  res.setHeader('Access-Control-Allow-Origin', origin);
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // Handle preflight
  if (req.method === 'OPTIONS') {
    res.status(204).send();
    return;
  }

  next();
}

app.use(corsMiddleware);

/**
 * Main endpoint: Get TOTP token for domain from origin
 */
app.get('/', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const origin = req.headers.origin;

    if (!origin) {
      res.status(400).json({
        error: 'Bad Request',
        message: 'Origin header is required',
        statusCode: 400,
      } satisfies ErrorResponse);
      return;
    }

    // Extract and sanitize domain
    const domain = extractDomain(origin);
    const sanitizedDomain = sanitizeDomain(domain);

    // Execute Bitwarden CLI command
    let command = `${config.bitwardenCliPath} get totp ${sanitizedDomain}`;
    const shellEnv: Record<string, string> = {};

    // Pass BW_SESSION both as env var and as --session flag
    if (config.bwSession) {
      shellEnv.BW_SESSION = config.bwSession;
      command += ` --session "${config.bwSession}"`;
    }

    const { stdout } = await executeShellCommand(command, {
      timeout: 10000,
      maxBuffer: 1024 * 100, // 100KB should be plenty for TOTP token
      env: shellEnv,
    });

    res.send(stdout);
  } catch (error) {
    next(error);
  }
});

/**
 * Health check endpoint
 */
app.get('/health', (_req: Request, res: Response): void => {
  res.json({ status: 'ok' });
});

/**
 * 404 handler
 */
app.use((_req: Request, res: Response): void => {
  res.status(404).json({
    error: 'Not Found',
    message: 'The requested endpoint does not exist',
    statusCode: 404,
  } satisfies ErrorResponse);
});

/**
 * Global error handler
 */
app.use((err: Error, _req: Request, res: Response, _next: NextFunction): void => {
  console.error('Error:', err);

  const statusCode = 500;
  const message = config.nodeEnv === 'production' ? 'Internal server error' : err.message;

  res.status(statusCode).json({
    error: 'Internal Server Error',
    message,
    statusCode,
  } satisfies ErrorResponse);
});

/**
 * Start server
 */
app.listen(config.port, () => {
  console.log(`Bitwarden API listening on port ${config.port}`);
  console.log(`Environment: ${config.nodeEnv}`);
  console.log(`Bitwarden CLI path: ${config.bitwardenCliPath}`);
});
