import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

export const fetchCurrentUser = createAsyncThunk('auth/me', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/auth/me');
    return data.data.user;
  } catch (err) {
    return rejectWithValue(err);
  }
});

export const registerUser = createAsyncThunk('auth/register', async (payload, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/auth/register', payload);
    return data.data.user;
  } catch (err) {
    return rejectWithValue(err);
  }
});

export const loginUser = createAsyncThunk('auth/login', async (payload, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/auth/login', payload);
    return data.data.user;
  } catch (err) {
    return rejectWithValue(err);
  }
});

export const googleLogin = createAsyncThunk('auth/google', async (credential, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/auth/google', { credential });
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

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    initialized: false, // Prevents redirect flash before /auth/me resolves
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
    };
    const handleAuthError = (state, action) => {
      state.loading = false;
      state.error = action.payload?.message || 'Authentication failed';
    };

    builder
      .addCase(fetchCurrentUser.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchCurrentUser.fulfilled, handleAuthSuccess)
      .addCase(fetchCurrentUser.rejected, (state) => {
        state.loading = false;
        state.user = null;
        state.initialized = true;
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
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
      });
  },
});

export const { clearAuthError } = authSlice.actions;
export default authSlice.reducer;