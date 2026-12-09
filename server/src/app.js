import express from 'express';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';
import { config } from './config.js';
import { AppError, handleError } from './errors.js';
import { authRouter } from './routes/auth.js';
import { readingsRouter } from './routes/readings.js';
import { reportsRouter } from './routes/reports.js';

export const app = express();
app.disable('x-powered-by');
app.use(helmet({ strictTransportSecurity: config.production ? undefined : false,
  contentSecurityPolicy: { directives: { upgradeInsecureRequests: config.production ? [] : null } } }));
app.use(express.json({ limit: '10kb' }));
app.use(cookieParser());
app.use('/api', (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  // Same-origin app + Origin checking protects cookie-authenticated writes from CSRF.
  if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method) && req.get('origin') !== config.origin) {
    throw new AppError(403, 'Request origin is not allowed.');
  }
  next();
});
app.use('/api/auth', authRouter);
app.use('/api/readings', readingsRouter);
app.use('/api/reports', reportsRouter);
app.use('/api', (req, res) => res.status(404).json({ message: 'Endpoint not found.' }));

const clientDirectory = fileURLToPath(new URL('../../client/dist/', import.meta.url));
if (existsSync(clientDirectory)) {
  app.use(express.static(clientDirectory));
  app.get('/{*path}', (req, res) => res.sendFile(`${clientDirectory}/index.html`));
}
app.use(handleError);
