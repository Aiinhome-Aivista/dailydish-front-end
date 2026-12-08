import axiosApi from '../../../lib/axiosApi';
import { API_ENDPOINTS } from '../../../config/endpoints';
import type { LoginPayload, LoginResponse } from '../types/login';
import type { SignUpPayload, SignUpResponse } from '../types/signUp';
import type { CaptchaResponse } from '../types/captcha';


export const authService = {
    login: async (credentials: LoginPayload): Promise<LoginResponse | null> => {
        return await axiosApi<LoginResponse>(API_ENDPOINTS.LOGIN, {
            method: 'POST',
            data: credentials,
        });
    },

    register: async (userData: SignUpPayload): Promise<SignUpResponse | null> => {
        return await axiosApi<SignUpResponse>(API_ENDPOINTS.REGISTER, {
            method: 'POST',
            data: userData,
        });
    },

    checkEmail: async (email: string): Promise<{ status: string; available: boolean; message: string } | null> => {
        return await axiosApi(`${API_ENDPOINTS.CHECK_EMAIL}?email=${encodeURIComponent(email)}`, {
            method: 'GET',
        });
    },

    getCaptcha: async (): Promise<CaptchaResponse | null> => {
        return await axiosApi<CaptchaResponse>(API_ENDPOINTS.CAPTCHA, {
            method: 'GET'
        });
    },

    googleAuth: async (token: string): Promise<LoginResponse | null> => {
        return await axiosApi<LoginResponse>(API_ENDPOINTS.GOOGLE_AUTH, {
            method: 'POST',
            data: { token },
        });
    },

    sendPasswordResetOtp: async (email: string): Promise<{ status: string; message: string; masked_email?: string; expires_in_seconds?: number } | null> => {
        return await axiosApi(API_ENDPOINTS.FORGOT_PASSWORD_SEND_OTP, {
            method: 'POST',
            data: { email },
        });
    },

    resetPassword: async (payload: { email: string; otp: string; new_password: string; confirm_password: string }): Promise<{ status: string; message: string } | null> => {
        return await axiosApi(API_ENDPOINTS.FORGOT_PASSWORD_RESET, {
            method: 'POST',
            data: payload,
        });
    }
};
