import { createSlice } from '@reduxjs/toolkit';

const tokenKey = 'careergenie_token';
const userKey = 'careergenie_user';

const savedToken = localStorage.getItem(tokenKey);
let savedUser = null;
try {
  const userStr = localStorage.getItem(userKey);
  if (userStr) savedUser = JSON.parse(userStr);
} catch (e) {
  console.error('Failed to parse saved user:', e);
}

const initialState = {
  user: savedUser,
  token: savedToken,
  role: savedUser ? savedUser.role : null,
  isAuthenticated: !!savedToken,
  loading: false,
  error: null
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loginStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    loginSuccess: (state, action) => {
      const { user, token } = action.payload;
      state.loading = false;
      state.isAuthenticated = true;
      state.user = user;
      state.token = token;
      state.role = user.role;
      state.error = null;
      
      localStorage.setItem(tokenKey, token);
      localStorage.setItem(userKey, JSON.stringify(user));
    },
    loginFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.role = null;
      state.isAuthenticated = false;
      state.loading = false;
      state.error = null;
      
      localStorage.removeItem(tokenKey);
      localStorage.removeItem(userKey);
    },
    setMockUser: (state, action) => {
      const { name, email, role } = action.payload;
      const mockUser = { id: `mock-${role}-id`, name, email, role };
      const mockToken = `mock-jwt-token-for-${role}`;
      
      state.isAuthenticated = true;
      state.role = role;
      state.user = mockUser;
      state.token = mockToken;
      state.error = null;
      
      localStorage.setItem(tokenKey, mockToken);
      localStorage.setItem(userKey, JSON.stringify(mockUser));
    }
  }
});

export const { loginStart, loginSuccess, loginFailure, logout, setMockUser } = authSlice.actions;
export default authSlice.reducer;
