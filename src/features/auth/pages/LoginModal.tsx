import { useState, useEffect } from 'react';
import { Mail, Lock, Eye, EyeOff, X, RefreshCw, ArrowLeft, KeyRound } from 'lucide-react';
import GoogleAuthButton from '../components/GoogleAuthButton';
import logo from '../../../assets/icons/Recipe logo.svg';
import BrandName from '../../../components/common/BrandName';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../../../shared/context/ToastContext';

import { useNavigate } from 'react-router-dom';
import { generateRecipes } from '../../pantry/api/recipeConfigurationService';
import type { RecipeGenerationRequest } from '../../pantry/types/recipeConfigurationChat';
import { authService } from '../api/authService';
import type { CaptchaResponse } from '../types/captcha';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSwitchToSignUp: () => void;
}

function LoginModal({ isOpen, onClose, onSwitchToSignUp }: LoginModalProps) {
  const { showToast } = useToast();
  const navigate = useNavigate();
  const { login, googleLogin } = useAuth();

  const [mode, setMode] = useState<'login' | 'forgot-password'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [captcha, setCaptcha] = useState('');
  const [captchaData, setCaptchaData] = useState<CaptchaResponse | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRefreshingCaptcha, setIsRefreshingCaptcha] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  // Forgot Password (OTP) State
  const [resetStep, setResetStep] = useState<'ENTER_EMAIL' | 'VERIFY_OTP'>('ENTER_EMAIL');
  const [resetEmail, setResetEmail] = useState('');
  const [resetMaskedEmail, setResetMaskedEmail] = useState<string | null>(null);
  const [resetOtp, setResetOtp] = useState('');
  const [resetNewPassword, setResetNewPassword] = useState('');
  const [resetConfirmPassword, setResetConfirmPassword] = useState('');
  const [showResetNewPassword, setShowResetNewPassword] = useState(false);
  const [showResetConfirmPassword, setShowResetConfirmPassword] = useState(false);
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isResettingPassword, setIsResettingPassword] = useState(false);
  const [resendCountdown, setResendCountdown] = useState(0);

  const fetchCaptcha = async () => {
    setIsRefreshingCaptcha(true);
    try {
      const data = await authService.getCaptcha();
      if (data) {
        setCaptchaData(data);
        setCaptcha('');
      }
    } catch (err) {
      console.error('Failed to fetch captcha:', err);
    } finally {
      setIsRefreshingCaptcha(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      setMode('login');
      setResetStep('ENTER_EMAIL');
      fetchCaptcha();
    }
  }, [isOpen]);

  useEffect(() => {
    if (resendCountdown <= 0) return;
    const timer = setInterval(() => {
      setResendCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCountdown]);

  const handlePostAuthRedirect = async () => {
    const pendingData = localStorage.getItem('pending_recipe_data');
    if (pendingData) {
      try {
        const parsedData = JSON.parse(pendingData);
        localStorage.removeItem('pending_recipe_data');

        const payload: RecipeGenerationRequest = {
          ingredients: parsedData.ingredients || [],
          cuisine_preference: (parsedData.cuisine as string) || 'Any',
          number_of_people: Number(parsedData.number_of_people || 2),
          cooking_time: (parsedData.cooking_time as string) || '30m',
          cooking_preference: (parsedData.meal_type as string) || 'Daily'
        };

        showToast('info', 'Generating', 'Preparing your custom menu...');
        const response = await generateRecipes(payload);

        if (response && response.status === 'success') {
          const respData = response as any;
          const recipes = respData.data?.recipes || respData.data?.data?.recipes || [];
          onClose();
          navigate('/ai-menu', { state: { recipes } });
        } else {
          showToast('error', 'Generation Failed', 'Could not generate recipes from saved chat.');
          onClose();
        }
      } catch {
        onClose();
      }
    } else {
      onClose();
      navigate('/recipe-configuration-chat');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      showToast('error', 'Missing Fields', 'Please enter both email and password.');
      return;
    }
    try {
      setIsSubmitting(true);
      await login({
        email: email.trim(),
        password,
        captcha,
        captcha_id: captchaData?.captcha_id
      });
      showToast('success', 'Success', 'Login Successful!');
      await handlePostAuthRedirect();
    } catch (err: any) {
      showToast('error', 'Login Failed', err?.message || 'Invalid email, password, or captcha.');
      fetchCaptcha();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSuccess = async (accessToken: string) => {
    try {
      setIsGoogleLoading(true);
      await googleLogin(accessToken);
      showToast('success', 'Success', 'Signed in with Google!');
      await handlePostAuthRedirect();
    } catch (err: any) {
      showToast('error', 'Google Sign-In Failed', err?.message || 'Google sign-in failed. Please try again.');
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const handleSendOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!resetEmail.trim()) {
      showToast('error', 'Missing Email', 'Please enter your registered email address.');
      return;
    }

    try {
      setIsSendingOtp(true);
      const res = await authService.sendPasswordResetOtp(resetEmail.trim());
      if (res && res.status === 'success') {
        setResetMaskedEmail(res.masked_email || resetEmail.trim());
        setResetStep('VERIFY_OTP');
        setResendCountdown(60);
        showToast('success', 'OTP Sent', res.message || 'Verification code sent to your email.');
      } else {
        showToast('error', 'Failed', res?.message || 'Failed to send verification code.');
      }
    } catch (err: any) {
      showToast('error', 'Error', err?.message || 'Could not send OTP. Please check your email.');
    } finally {
      setIsSendingOtp(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (resetNewPassword.length < 6) {
      showToast('error', 'Weak Password', 'New password must be at least 6 characters.');
      return;
    }
    if (resetNewPassword !== resetConfirmPassword) {
      showToast('error', 'Mismatch', 'Passwords do not match.');
      return;
    }

    try {
      setIsResettingPassword(true);
      const res = await authService.resetPassword({
        email: resetEmail.trim(),
        otp: resetOtp.trim(),
        new_password: resetNewPassword,
        confirm_password: resetConfirmPassword,
      });

      if (res && res.status === 'success') {
        showToast('success', 'Password Updated', res.message || 'You can now log in with your new password.');
        setMode('login');
        setResetStep('ENTER_EMAIL');
        setResetOtp('');
        setResetNewPassword('');
        setResetConfirmPassword('');
        setEmail(resetEmail.trim());
        fetchCaptcha();
      } else {
        showToast('error', 'Reset Failed', res?.message || 'Failed to reset password.');
      }
    } catch (err: any) {
      showToast('error', 'Reset Failed', err?.message || 'Invalid OTP or reset failed.');
    } finally {
      setIsResettingPassword(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 flex justify-center items-center p-4 z-50">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm animate-fadeIn"
        onClick={onClose}
      />

      {/* Modal */}
      <div className='relative w-full max-w-md rounded-3xl border border-white/30 bg-white/10 p-6 sm:p-7 shadow-2xl backdrop-blur-xl flex flex-col items-center gap-4 max-h-[92vh] overflow-y-auto no-scrollbar animate-zoomIn'>
        {/* Close Button */}
        <button
          onClick={onClose}
          className='absolute top-4 right-4 text-white/60 hover:text-white transition-colors cursor-pointer'
          aria-label="Close"
        >
          <X size={24} />
        </button>

        {/* Header */}
        <div className='text-center'>
          <img src={logo} alt="Logo" className="w-14 h-14 mx-auto mb-2" />
          <h1 className='text-white text-2xl font-bold mb-1'>
            {mode === 'login' ? <BrandName variant="dark" /> : 'Reset Password'}
          </h1>
          <p className='text-white/70 text-sm'>
            {mode === 'login'
              ? 'Everyday ingredients. Everyday magic'
              : resetStep === 'ENTER_EMAIL'
                ? 'Enter your email to receive a 6-digit OTP'
                : `Enter the 6-digit code sent to ${resetMaskedEmail || resetEmail}`}
          </p>
        </div>

        {mode === 'login' ? (
          <form onSubmit={handleSubmit} className='w-full flex flex-col gap-3.5'>
            <div className='relative group'>
              <Mail className='absolute left-4 top-1/2 -translate-y-1/2 text-white/60 group-focus-within:text-white transition-colors' size={20} />
              <input
                type='email'
                placeholder='Email Address'
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className='w-full bg-white/5 border border-white/30 rounded-xl py-3.5 pl-12 pr-4 text-white placeholder-white/50 focus:outline-none focus:border-white/80 focus:bg-white/10 transition-all'
              />
            </div>
            <div className='flex flex-col gap-1.5'>
              <div className='relative group'>
                <Lock className='absolute left-4 top-1/2 -translate-y-1/2 text-white/60 group-focus-within:text-white transition-colors' size={20} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder='Password'
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className='w-full bg-white/5 border border-white/30 rounded-xl py-3.5 pl-12 pr-12 text-white placeholder-white/50 focus:outline-none focus:border-white/80 focus:bg-white/10 transition-all'
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-white/60 hover:text-white transition-colors cursor-pointer"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setResetEmail(email);
                    setResetStep('ENTER_EMAIL');
                    setMode('forgot-password');
                  }}
                  className="text-xs text-white/80 hover:text-white hover:underline cursor-pointer font-medium"
                >
                  Forgot Password?
                </button>
              </div>
            </div>

            {/* Captcha Section */}
            <div className="flex flex-col gap-2.5">
              <div className="flex items-center gap-3">
                <div className="flex-1 bg-white/20 rounded-xl p-2 flex items-center justify-center min-h-12 overflow-hidden">
                  {captchaData ? (() => {
                    const image = captchaData.captcha_image || (captchaData as any).image;
                    if (image) {
                      const src = image.startsWith('http') || image.startsWith('data:image')
                        ? image
                        : `data:image/png;base64,${image}`;
                      return <img src={src} alt="Captcha" className="max-h-full invert" />;
                    }
                    if ((captchaData as any).captcha) {
                      return (
                        <div className="text-white font-mono text-xl tracking-[0.4em] font-bold select-none px-4 py-1 rounded-lg">
                          {(captchaData as any).captcha}
                        </div>
                      );
                    }
                    return <span className="text-white/40 text-xs">Invalid data</span>;
                  })() : (
                    <div className="w-full h-8 bg-white/10 animate-pulse rounded" />
                  )}
                </div>
                <button
                  type="button"
                  onClick={fetchCaptcha}
                  disabled={isRefreshingCaptcha}
                  className="p-3 bg-white/20 hover:bg-white/30 text-white rounded-xl transition-all active:scale-[0.95] disabled:opacity-50"
                  title="Refresh Captcha"
                >
                  <RefreshCw size={20} className={isRefreshingCaptcha ? 'animate-spin' : ''} />
                </button>
              </div>
              <div className="relative group">
                <input
                  type="text"
                  placeholder="Enter Captcha"
                  required
                  value={captcha}
                  onChange={(e) => setCaptcha(e.target.value)}
                  className="w-full bg-white/5 border border-white/30 rounded-xl py-3 px-4 text-white placeholder-white/50 focus:outline-none focus:border-white/80 focus:bg-white/10 transition-all text-center tracking-widest font-mono uppercase"
                />
              </div>
            </div>

            {/* Actions */}
            <div className='w-full flex flex-col gap-3 mt-1'>
              <button
                type="submit"
                disabled={isSubmitting || isGoogleLoading}
                className='w-full py-3.5 bg-gradient-to-r from-[#E85D04] to-[#F48C06] hover:brightness-110 text-white rounded-xl font-semibold transition shadow-lg active:scale-[0.98] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed'
              >
                {isSubmitting ? 'Logging in...' : 'Login'}
              </button>

              <div className="flex items-center gap-3 my-0.5">
                <div className="flex-1 h-px bg-white/20" />
                <span className="text-xs text-white/60 font-medium uppercase">or</span>
                <div className="flex-1 h-px bg-white/20" />
              </div>

              <GoogleAuthButton
                onSuccessToken={handleGoogleSuccess}
                onError={(msg) => showToast('error', 'Google Sign-In', msg)}
                disabled={isSubmitting}
                isLoading={isGoogleLoading}
              />

              <p className='text-white/70 text-sm text-center mt-1'>
                Don't have an account? <button
                  type='button'
                  className='text-white font-semibold hover:underline hover:text-white/90 cursor-pointer'
                  onClick={onSwitchToSignUp}
                >
                  Sign Up
                </button>
              </p>
            </div>
          </form>
        ) : resetStep === 'ENTER_EMAIL' ? (
          <form onSubmit={handleSendOtp} className='w-full flex flex-col gap-4'>
            <div className='relative group'>
              <Mail className='absolute left-4 top-1/2 -translate-y-1/2 text-white/60 group-focus-within:text-white transition-colors' size={20} />
              <input
                type='email'
                placeholder='Enter your registered email'
                required
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                className='w-full bg-white/5 border border-white/30 rounded-xl py-3.5 pl-12 pr-4 text-white placeholder-white/50 focus:outline-none focus:border-white/80 focus:bg-white/10 transition-all'
              />
            </div>

            <button
              type="submit"
              disabled={isSendingOtp}
              className='w-full py-3.5 bg-gradient-to-r from-[#E85D04] to-[#F48C06] hover:brightness-110 text-white rounded-xl font-semibold transition shadow-lg active:scale-[0.98] cursor-pointer disabled:opacity-50'
            >
              {isSendingOtp ? 'Sending OTP...' : 'Send Verification Code'}
            </button>

            <button
              type="button"
              onClick={() => {
                setMode('login');
              }}
              className="flex items-center justify-center gap-2 text-sm text-white/80 hover:text-white cursor-pointer"
            >
              <ArrowLeft size={16} /> Back to Login
            </button>
          </form>
        ) : (
          <form onSubmit={handleResetPassword} className='w-full flex flex-col gap-3.5'>
            <div className='relative group'>
              <KeyRound className='absolute left-4 top-1/2 -translate-y-1/2 text-white/60 group-focus-within:text-white transition-colors' size={20} />
              <input
                type='text'
                inputMode='numeric'
                maxLength={6}
                placeholder='6-Digit OTP'
                required
                value={resetOtp}
                onChange={(e) => setResetOtp(e.target.value.replace(/\D/g, ''))}
                className='w-full bg-white/5 border border-white/30 rounded-xl py-3.5 pl-12 pr-4 text-white placeholder-white/50 focus:outline-none focus:border-white/80 focus:bg-white/10 transition-all tracking-[0.3em] font-mono'
              />
            </div>

            <div className='relative group'>
              <Lock className='absolute left-4 top-1/2 -translate-y-1/2 text-white/60 group-focus-within:text-white transition-colors' size={20} />
              <input
                type={showResetNewPassword ? 'text' : 'password'}
                placeholder='New Password (min 6 chars)'
                required
                value={resetNewPassword}
                onChange={(e) => setResetNewPassword(e.target.value)}
                className='w-full bg-white/5 border border-white/30 rounded-xl py-3.5 pl-12 pr-12 text-white placeholder-white/50 focus:outline-none focus:border-white/80 focus:bg-white/10 transition-all'
              />
              <button
                type="button"
                onClick={() => setShowResetNewPassword(!showResetNewPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-white/60 hover:text-white cursor-pointer"
              >
                {showResetNewPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>

            <div className='relative group'>
              <Lock className='absolute left-4 top-1/2 -translate-y-1/2 text-white/60 group-focus-within:text-white transition-colors' size={20} />
              <input
                type={showResetConfirmPassword ? 'text' : 'password'}
                placeholder='Confirm New Password'
                required
                value={resetConfirmPassword}
                onChange={(e) => setResetConfirmPassword(e.target.value)}
                className='w-full bg-white/5 border border-white/30 rounded-xl py-3.5 pl-12 pr-12 text-white placeholder-white/50 focus:outline-none focus:border-white/80 focus:bg-white/10 transition-all'
              />
              <button
                type="button"
                onClick={() => setShowResetConfirmPassword(!showResetConfirmPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-white/60 hover:text-white cursor-pointer"
              >
                {showResetConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>

            <button
              type="submit"
              disabled={isResettingPassword}
              className='w-full py-3.5 bg-gradient-to-r from-[#E85D04] to-[#F48C06] hover:brightness-110 text-white rounded-xl font-semibold transition shadow-lg active:scale-[0.98] cursor-pointer disabled:opacity-50'
            >
              {isResettingPassword ? 'Updating...' : 'Reset Password'}
            </button>

            <div className="flex items-center justify-between text-xs text-white/80 pt-1">
              <button
                type="button"
                onClick={() => {
                  setResetStep('ENTER_EMAIL');
                }}
                className="flex items-center gap-1 hover:text-white cursor-pointer"
              >
                <ArrowLeft size={14} /> Change Email
              </button>

              <button
                type="button"
                disabled={resendCountdown > 0 || isSendingOtp}
                onClick={() => handleSendOtp()}
                className="hover:text-white hover:underline cursor-pointer disabled:opacity-50 disabled:no-underline"
              >
                {resendCountdown > 0 ? `Resend OTP (${resendCountdown}s)` : 'Resend OTP'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default LoginModal;
