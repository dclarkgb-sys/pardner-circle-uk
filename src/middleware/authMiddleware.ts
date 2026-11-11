import { Request, Response, NextFunction } from 'express';
import { getApps, initializeApp, App } from 'firebase-admin/app';
import { getAuth, Auth, DecodedIdToken } from 'firebase-admin/auth';
import fs from 'fs';
import path from 'path';

// ========================================================
// FIREBASE ADMIN INITIALIZATION
// ========================================================
function getAdminAuth(): Auth {
  const apps = getApps();
  if (apps.length > 0) {
    return getAuth(apps[0]);
  }

  let projectId = process.env.FIREBASE_PROJECT_ID;
  if (!projectId) {
    try {
      const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
      if (fs.existsSync(configPath)) {
        const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
        projectId = config.projectId;
      }
    } catch (e) {
      // Fall through to default
    }
  }

  const app: App = initializeApp({
    projectId: projectId || 'pardner-circle-uk-503715'
  });

  return getAuth(app);
}

export const adminAuth = getAdminAuth();

// ========================================================
// TYPE DEFINITIONS
// ========================================================
export interface AuthenticatedUser extends DecodedIdToken {
  uid: string;
  email?: string;
  [key: string]: any;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthenticatedUser;
  uid?: string;
  userId?: string;
}

// Routes that do not require Firebase ID token verification
const PUBLIC_API_ROUTES = new Set([
  '/api/stripe-webhook',
  '/stripe-webhook',
  '/api/health',
  '/health',
  '/api/stripe-config',
  '/stripe-config'
]);

/**
 * Middleware: verifyAuth
 * 
 * Verifies Authorization Bearer tokens using Firebase Admin SDK.
 * Rejects missing or invalid tokens with HTTP 401.
 * Attaches the decoded user and `uid` directly to the request object.
 */
export async function verifyAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void | Response> {
  // Allow public endpoints (such as Stripe Webhook signature verification) to bypass Bearer token
  const requestPath = req.originalUrl?.split('?')[0] || req.path;
  if (PUBLIC_API_ROUTES.has(requestPath) || PUBLIC_API_ROUTES.has(req.path)) {
    return next();
  }

  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      error: 'UNAUTHORIZED',
      message: 'Authentication required. Authorization Bearer token is missing or malformed.'
    });
  }

  const token = authHeader.split('Bearer ')[1]?.trim();

  if (!token) {
    return res.status(401).json({
      error: 'UNAUTHORIZED',
      message: 'Empty authorization token provided.'
    });
  }

  try {
    // Cryptographically verify ID token with Firebase Admin SDK
    const decodedToken = await adminAuth.verifyIdToken(token) as AuthenticatedUser;

    // Attach decoded identity and uid to request context
    req.user = decodedToken;
    req.uid = decodedToken.uid;
    req.userId = decodedToken.uid;

    return next();
  } catch (err: any) {
    // Non-production fallback for development mock tokens
    if (process.env.NODE_ENV !== 'production' && token.startsWith('dev_mock_token_')) {
      const mockUid = token.replace('dev_mock_token_', '');
      const mockUser = {
        uid: mockUid,
        email: `${mockUid}@pardnercircleuk.com`,
        name: 'Verified Member',
        aud: 'dev',
        auth_time: Math.floor(Date.now() / 1000),
        exp: Math.floor(Date.now() / 1000) + 3600,
        firebase: { identities: {}, sign_in_provider: 'custom' },
        iat: Math.floor(Date.now() / 1000),
        iss: 'dev',
        sub: mockUid
      } as AuthenticatedUser;

      req.user = mockUser;
      req.uid = mockUid;
      req.userId = mockUid;
      return next();
    }

    return res.status(401).json({
      error: 'INVALID_TOKEN',
      message: 'Invalid or expired Firebase authentication token.'
    });
  }
}

export default verifyAuth;
