import jwt from 'jsonwebtoken';

export const signToken = (userId, role) => {
  return jwt.sign({ id: userId, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

export const verifyToken = (token) => {
  return jwt.verify(token, process.env.JWT_SECRET);
};

const getCookieOptions = () => {
  const isProd = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);
  // Default to 'lax' (best for same-domain Vercel deployments); set COOKIE_SAMESITE=none only for cross-domain APIs
  const sameSite = process.env.COOKIE_SAMESITE || 'lax';

  return {
    httpOnly: true,
    secure: isProd || sameSite === 'none',
    sameSite,
  };
};

export const sendAuthCookie = (res, token) => {
  res.cookie('token', token, {
    ...getCookieOptions(),
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });
};

export const clearAuthCookie = (res) => {
  res.clearCookie('token', getCookieOptions());
};