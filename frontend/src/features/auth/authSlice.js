import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';
import { clearCache } from '../../utils/cache';

const USER_CACHE_KEY = 'taskflow_user_cache';
const TAB_TOKEN_KEY = 'taskflow_tab_token';

const readCachedUser = () => {
  try {
    const raw = sessionStorage.getItem(USER_CACHE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const writeCachedSession = (user, token) => {
  try {
    if (user) {
      sessionStorage.setItem(USER_CACHE_KEY, JSON.stringify(user));
      if (token) sessionStorage.setItem(TAB_TOKEN_KEY, token);
    } else {
      sessionStorage.removeItem(USER_CACHE_KEY);
      sessionStorage.removeItem(TAB_TOKEN_KEY);
    }
  } catch {
    // Ignore storage errors
  }
};

export const fetchCurrentUser = createAsyncThunk('auth/me', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/auth/me');
    if (data.data.token) {
      sessionStorage.setItem(TAB_TOKEN_KEY, data.data.token);
    }
    return data.data.user;
  } catch (err) {
    return rejectWithValue(err);
  }
});

export const registerUser = createAsyncThunk('auth/register', async (payload, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/auth/register', payload);
    writeCachedSession(data.data.user, data.data.token);
    return data.data.user;
  } catch (err) {
    return rejectWithValue(err);
  }
});

export const loginUser = createAsyncThunk('auth/login', async (payload, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/auth/login', payload);
    writeCachedSession(data.data.user, data.data.token);
    return data.data.user;
  } catch (err) {
    return rejectWithValue(err);
  }
});

export const googleLogin = createAsyncThunk('auth/google', async (credential, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/auth/google', { credential });
    writeCachedSession(data.data.user, data.data.token);
    return data.data.user;
  } catch (err) {
    return rejectWithValue(err);
  }
});

export const facebookLogin = createAsyncThunk(
  'auth/facebook',
  async (payload, { rejectWithValue }) => {
    try {
      const body = typeof payload === 'string' ? { accessToken: payload } : payload;
      const { data } = await api.post('/auth/facebook', body);
      writeCachedSession(data.data.user, data.data.token);
      return data.data.user;
    } catch (err) {
      return rejectWithValue(err);
    }
  }
);

export const updateProfile = createAsyncThunk(
  'auth/updateProfile',
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await api.put('/auth/profile', payload);
      return data.data.user;
    } catch (err) {
      return rejectWithValue(err);
    }
  }
);

export const logoutUser = createAsyncThunk('auth/logout', async () => {
  await api.post('/auth/logout');
});

const cachedUser = readCachedUser();

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: cachedUser,
    initialized: Boolean(cachedUser), // Instant UI render on reload; still verified in background via /auth/me
    loading: false,
    error: null,
  },
  reducers: {
    clearAuthError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    const handleAuthPending = (state) => {
      state.loading = true;
      state.error = null;
    };
    const handleAuthSuccess = (state, action) => {
      state.loading = false;
      state.user = action.payload;
      state.initialized = true;
      writeCachedSession(action.payload);
    };
    const handleAuthError = (state, action) => {
      state.loading = false;
      state.error = action.payload?.message || 'Authentication failed';
    };

    builder
      .addCase(fetchCurrentUser.pending, (state) => {
        if (!state.initialized) state.loading = true;
      })
      .addCase(fetchCurrentUser.fulfilled, handleAuthSuccess)
      .addCase(fetchCurrentUser.rejected, (state, action) => {
        state.loading = false;
        state.initialized = true;
        // Clear stale cached user only if backend explicitly rejected session (401)
        if (action.payload?.status === 401) {
          state.user = null;
          writeCachedSession(null);
        }
      })
      .addCase(registerUser.pending, handleAuthPending)
      .addCase(registerUser.fulfilled, handleAuthSuccess)
      .addCase(registerUser.rejected, handleAuthError)
      .addCase(loginUser.pending, handleAuthPending)
      .addCase(loginUser.fulfilled, handleAuthSuccess)
      .addCase(loginUser.rejected, handleAuthError)
      .addCase(googleLogin.pending, handleAuthPending)
      .addCase(googleLogin.fulfilled, handleAuthSuccess)
      .addCase(googleLogin.rejected, handleAuthError)
      .addCase(facebookLogin.pending, handleAuthPending)
      .addCase(facebookLogin.fulfilled, handleAuthSuccess)
      .addCase(facebookLogin.rejected, handleAuthError)
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.user = action.payload;
        writeCachedSession(action.payload);
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        writeCachedSession(null);
        clearCache();
      });
  },
});

export const { clearAuthError } = authSlice.actions;
export default authSlice.reducer;