import { NextFunction, Request, Response } from 'express';
import { DecodedIdToken } from 'firebase-admin/auth';
import { getOrCreateUser } from '../../src/db/queries.ts';
import { adminAuth } from '../lib/firebase-admin.ts';

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required. Please sign in.' });
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    return res.status(401).json({ error: 'Authentication token is empty.' });
  }

  try {
    const decoded = await adminAuth.verifyIdToken(token);
    req.user = decoded;
    if (decoded.email) {
      await getOrCreateUser(decoded.uid, decoded.email, decoded.name ?? null);
    }
    return next();
  } catch (error) {
    console.error('Firebase token verification error:', error);
    return res.status(401).json({ error: 'Invalid or expired authentication token.' });
  }
};

export const optionalAuth = async (
  req: AuthRequest,
  _res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next();
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    return next();
  }

  try {
    const decoded = await adminAuth.verifyIdToken(token);
    req.user = decoded;
    if (decoded.email) {
      await getOrCreateUser(decoded.uid, decoded.email, decoded.name ?? null);
    }
  } catch (error) {
    console.warn('Optional auth token ignored:', error);
  }
  return next();
};

export function isAdminUser(user?: DecodedIdToken): boolean {
  if (!user?.email) return false;
  const configuredAdmin = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const userEmail = user.email.trim().toLowerCase();
  return userEmail === 'athira77@gmail.com' || (configuredAdmin !== '' && userEmail === configuredAdmin);
}
