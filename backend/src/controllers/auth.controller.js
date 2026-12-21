import * as authService from '../services/auth.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendAuthCookie, clearAuthCookie } from '../utils/jwt.js';

export const register = asyncHandler(async (req, res) => {
  const { user, token } = await authService.registerUser(req.body);
  sendAuthCookie(res, token);
  res.status(201).json({ success: true, data: { user, token } });
});

export const login = asyncHandler(async (req, res) => {
  const { user, token } = await authService.loginUser(req.body);
  sendAuthCookie(res, token);
  res.status(200).json({ success: true, data: { user, token } });
});

export const googleLogin = asyncHandler(async (req, res) => {
  const { user, token } = await authService.loginWithGoogle(req.body.credential);
  sendAuthCookie(res, token);
  res.status(200).json({ success: true, data: { user, token } });
});

export const facebookLogin = asyncHandler(async (req, res) => {
  const { user, token } = await authService.loginWithFacebook(req.body);
  sendAuthCookie(res, token);
  res.status(200).json({ success: true, data: { user, token } });
});

export const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      token: req.token,
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
        avatar: req.user.avatar,
        authProvider: req.user.authProvider,
        createdAt: req.user.createdAt,
      },
    },
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const user = await authService.updateUserProfile(req.user._id, req.body);
  res.status(200).json({ success: true, data: { user } });
});

export const logout = asyncHandler(async (req, res) => {
  clearAuthCookie(res);
  res.status(200).json({ success: true, message: 'Logged out successfully.' });
});