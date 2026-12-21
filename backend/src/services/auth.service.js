import { OAuth2Client } from 'google-auth-library';
import axios from 'axios';
import User from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { signToken } from '../utils/jwt.js';

let googleClient;
const getGoogleClient = () => {
  if (!googleClient) {
    googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
  }
  return googleClient;
};

const sanitizeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  avatar: user.avatar,
  authProvider: user.authProvider,
  createdAt: user.createdAt,
});

export const registerUser = async ({ name, email, password }) => {
  const existing = await User.findOne({ email });
  if (existing) {
    throw new AppError('An account with this email already exists.', 409);
  }

  // First registered user becomes Admin automatically to ease initial setup; all others default to Member
  const userCount = await User.countDocuments();
  const role = userCount === 0 ? 'Admin' : 'Member';

  const user = await User.create({
    name,
    email,
    password,
    role,
    authProvider: 'local',
  });

  const token = signToken(user._id, user.role);
  return { user: sanitizeUser(user), token };
};

export const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email }).select('+password');

  if (!user) {
    throw new AppError('Invalid email or password.', 401);
  }

  if (!user.password) {
    throw new AppError(
      user.authProvider !== 'local'
        ? `This account uses ${user.authProvider} login. Please continue with ${user.authProvider}.`
        : 'No password is set for this account. Please sign in with Google or Facebook.',
      400
    );
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new AppError('Invalid email or password.', 401);
  }

  const token = signToken(user._id, user.role);
  return { user: sanitizeUser(user), token };
};

export const loginWithGoogle = async (credential) => {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) {
    throw new AppError('Google login is not configured on the server.', 500);
  }

  let payload;
  try {
    const ticket = await getGoogleClient().verifyIdToken({
      idToken: credential,
      audience: clientId,
    });
    payload = ticket.getPayload();
  } catch (err) {
    if (process.env.NODE_ENV !== 'production') {
      console.error('Google token verification failed:', err.message);
    }
    throw new AppError('Invalid or expired Google token.', 401);
  }

  if (!payload?.email) {
    throw new AppError('Google account did not provide an email address.', 400);
  }

  let user = await User.findOne({ email: payload.email.toLowerCase() });

  if (!user) {
    const userCount = await User.countDocuments();
    user = await User.create({
      name: payload.name || payload.email.split('@')[0],
      email: payload.email.toLowerCase(),
      role: userCount === 0 ? 'Admin' : 'Member',
      authProvider: 'google',
      providerId: payload.sub,
      avatar: payload.picture || '',
    });
  } else if (!user.avatar && payload.picture) {
    user.avatar = payload.picture;
    await user.save();
  }

  const token = signToken(user._id, user.role);
  return { user: sanitizeUser(user), token };
};

export const loginWithFacebook = async ({ accessToken: rawAccessToken, code, redirectUri }) => {
  let fbData;
  try {
    let accessToken = rawAccessToken;

    // 0. If using OAuth redirect flow, exchange authorization code for an access token
    if (!accessToken && code && redirectUri) {
      const tokenRes = await axios.get('https://graph.facebook.com/v21.0/oauth/access_token', {
        params: {
          client_id: process.env.FACEBOOK_APP_ID,
          client_secret: process.env.FACEBOOK_APP_SECRET,
          redirect_uri: redirectUri,
          code,
        },
      });
      accessToken = tokenRes.data?.access_token;
      if (!accessToken) {
        throw new Error('Facebook did not return an access token.');
      }
    }

    // 1. Validate the token belongs to your Facebook App
    const appToken = `${process.env.FACEBOOK_APP_ID}|${process.env.FACEBOOK_APP_SECRET}`;
    const debugRes = await axios.get('https://graph.facebook.com/debug_token', {
      params: { input_token: accessToken, access_token: appToken },
    });

    if (!debugRes.data?.data?.is_valid) {
      throw new Error('Invalid token');
    }

    // 2. Fetch user profile from Facebook Graph API
    const profileRes = await axios.get('https://graph.facebook.com/me', {
      params: {
        fields: 'id,name,email,picture.type(large)',
        access_token: accessToken,
      },
    });
    fbData = profileRes.data;
  } catch (err) {
    if (process.env.NODE_ENV !== 'production') {
      console.error('Facebook token verification failed:', err.response?.data || err.message);
    }
    throw new AppError('Invalid or expired Facebook access token.', 401);
  }

  if (!fbData?.id) {
    throw new AppError('Facebook account did not return a user ID.', 400);
  }

  const fbEmail = fbData.email ? fbData.email.toLowerCase() : null;
  const fallbackEmail = `fb_${fbData.id}@noemail.facebook.local`;

  // 1. Always match returning Facebook users by providerId (works even without email)
  let user = await User.findOne({ authProvider: 'facebook', providerId: fbData.id });

  // 2. Otherwise match an existing account by verified Facebook email
  if (!user && fbEmail) {
    user = await User.findOne({ email: fbEmail });
  }

  if (!user) {
    const userCount = await User.countDocuments();
    user = await User.create({
      name: fbData.name || 'Facebook User',
      email: fbEmail || fallbackEmail,
      role: userCount === 0 ? 'Admin' : 'Member',
      authProvider: 'facebook',
      providerId: fbData.id,
      avatar: fbData.picture?.data?.url || '',
    });
  } else {
    let changed = false;
    // Upgrade placeholder email automatically if Facebook later provides a real email
    if (fbEmail && user.email.endsWith('@noemail.facebook.local')) {
      const emailTaken = await User.exists({ email: fbEmail, _id: { $ne: user._id } });
      if (!emailTaken) {
        user.email = fbEmail;
        changed = true;
      }
    }
    if (!user.avatar && fbData.picture?.data?.url) {
      user.avatar = fbData.picture.data.url;
      changed = true;
    }
    if (changed) {
      await user.save();
    }
  }

  const token = signToken(user._id, user.role);
  return { user: sanitizeUser(user), token };
};

export const updateUserProfile = async (userId, updates) => {
  const user = await User.findById(userId).select('+password');
  if (!user) {
    throw new AppError('User not found.', 404);
  }

  if (updates.name !== undefined) user.name = updates.name;
  if (updates.avatar !== undefined) user.avatar = updates.avatar;

  if (updates.newPassword) {
    if (user.authProvider === 'local') {
      if (!updates.currentPassword) {
        throw new AppError('Current password is required to set a new password.', 400);
      }
      const isMatch = await user.comparePassword(updates.currentPassword);
      if (!isMatch) {
        throw new AppError('Current password is incorrect.', 400);
      }
    }
    user.password = updates.newPassword;
  }

  await user.save();
  return sanitizeUser(user);
};