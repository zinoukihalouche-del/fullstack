import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

// ─── Async Thunks (call the real backend) ─────────────────────

export const login = createAsyncThunk(
    "auth/login",
    async ({ email, password }, thunkAPI) => {
        const res = await fetch("https://fullstack-production-58fc9774.up.railway.app/api/users/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password }),
        });

        const data = await res.json();
        if (!res.ok) return thunkAPI.rejectWithValue(data.message);

        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));

        return data.user; // { id, nom, prenom, role, pole }
    }
);

export const logout = createAsyncThunk("auth/logout", async () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
});

// ─── Slice ─────────────────────────────────────────────────────

const authSlice = createSlice({
    name: "auth",
    initialState: {
        user: JSON.parse(localStorage.getItem("user")) || null,
        loading: false,
        error: null,
    },
    reducers: {
        // keep these for admin user management if needed later
        register: () => { },
        deleteUser: () => { },
    },
    extraReducers: (builder) => {
        builder
            .addCase(login.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(login.fulfilled, (state, action) => {
                state.loading = false;
                state.user = action.payload;
            })
            .addCase(login.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(logout.fulfilled, (state) => {
                state.user = null;
            });
    },
});

export const { register, deleteUser } = authSlice.actions;

export default authSlice.reducer;