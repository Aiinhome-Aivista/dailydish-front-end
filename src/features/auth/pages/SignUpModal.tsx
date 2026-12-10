import { useState, useEffect } from 'react';
import { Mail, Lock, User, Eye, EyeOff, X, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import GoogleAuthButton from '../components/GoogleAuthButton';
import logo from '../../../assets/icons/Recipe logo.svg';
import BrandName from '../../../components/common/BrandName';
import { authService } from '../api/authService';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../../../shared/context/ToastContext';

interface SignUpModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSwitchToLogin: () => void;
}

function SignUpModal({ isOpen, onClose, onSwitchToLogin }: SignUpModalProps) {
  const { showToast } = useToast();
  const { googleLogin } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirm_password: ''
  });
  const [loading, setLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [emailStatus, setEmailStatus] = useState<'idle' | 'checking' | 'available' | 'taken' | 'invalid'>('idle');
  const [emailMessage, setEmailMessage] = useState<string>('');

  useEffect(() => {
    if (isOpen) {
      setEmailStatus('idle');
      setEmailMessage('');
    }
  }, [isOpen]);

  useEffect(() => {
    const trimmed = formData.email.trim();
    if (!trimmed) {
      setEmailStatus('idle');
      setEmailMessage('');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmed)) {
      setEmailStatus('invalid');
      setEmailMessage('Enter a valid email address.');
      return;
    }

    setEmailStatus('checking');
    const timer = setTimeout(async () => {
      try {
        const res = await authService.checkEmail(trimmed);
        if (res && res.available) {
          setEmailStatus('available');
          setEmailMessage('Email is available');
        } else {
          setEmailStatus('taken');
          setEmailMessage(res?.message || 'This email is already registered.');
        }
      } catch {
        setEmailStatus('idle');
        setEmailMessage('');
      }
    }, 450);

    return () => clearTimeout(timer);
  }, [formData.email]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (emailStatus === 'taken') {
      showToast('error', 'Duplicate Email', 'This email is already registered. Please log in instead.');
      return;
    }

    if (formData.password.length < 6) {
      showToast('error', 'Weak Password', 'Password must be at least 6 characters.');
      return;
    }

    if (formData.password !== formData.confirm_password) {
      showToast('error', 'Mismatch', 'Passwords do not match');
      return;
    }

    setLoading(true);

    try {
      const response = await authService.register(formData);
      if (response && response.status === 'success') {
        showToast('success', 'Success', response.message || "Registration Successful!");
        onSwitchToLogin();
      } else {
        showToast('error', 'Registration Failed', response?.message || 'Registration failed');
      }
    } catch (err: any) {
      showToast('error', 'Registration Failed', err.message || 'An error occurred during registration');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (accessToken: string) => {
    try {
      setIsGoogleLoading(true);
      await googleLogin(accessToken);
      showToast('success', 'Success', 'Signed in with Google!');
      onClose();
      navigate('/recipe-configuration-chat');
    } catch (err: any) {
      showToast('error', 'Google Sign-Up Failed', err?.message || 'Google sign-up failed. Please try again.');
    } finally {
      setIsGoogleLoading(false);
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
          className='absolute top-4 right-4 text-white/60 hover:text-white transition-colors z-10 cursor-pointer'
          aria-label="Close"
        >
          <X size={24} />
        </button>

        {/* Header */}
        <div className='text-center'>
          <img src={logo} alt="Logo" className="w-14 h-14 mx-auto mb-2" />
          <h1 className='text-white text-2xl font-bold mb-1'>
            <BrandName variant="dark" />
          </h1>
          <p className='text-white/70 text-sm'>Everyday ingredients. Everyday magic</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className='w-full flex flex-col gap-3.5'>
          {/* Full Name */}
          <div className='relative group'>
            <User className='absolute left-4 top-1/2 -translate-y-1/2 text-white/60 group-focus-within:text-white transition-colors' size={20} />
            <input
              type='text'
              name='username'
              placeholder='Full Name'
              value={formData.username}
              onChange={handleChange}
              required
              className='w-full bg-white/5 border border-white/30 rounded-xl py-3.5 pl-12 pr-4 text-white placeholder-white/50 focus:outline-none focus:border-white/80 focus:bg-white/10 transition-all'
            />
          </div>

          {/* Email */}
          <div className='flex flex-col gap-1'>
            <div className='relative group'>
              <Mail className='absolute left-4 top-1/2 -translate-y-1/2 text-white/60 group-focus-within:text-white transition-colors' size={20} />
              <input
                type='email'
                name='email'
                placeholder='Email Address'
                value={formData.email}
                onChange={handleChange}
                required
                className={`w-full bg-white/5 border rounded-xl py-3.5 pl-12 pr-10 text-white placeholder-white/50 focus:outline-none focus:bg-white/10 transition-all ${
                  emailStatus === 'taken' || emailStatus === 'invalid'
                    ? 'border-red-400 focus:border-red-400'
                    : emailStatus === 'available'
                      ? 'border-emerald-400/80 focus:border-emerald-400'
                      : 'border-white/30 focus:border-white/80'
                }`}
              />
              {emailStatus === 'checking' && (
                <Loader2 className='absolute right-3.5 top-1/2 -translate-y-1/2 text-white/60 animate-spin' size={18} />
              )}
              {emailStatus === 'available' && (
                <CheckCircle2 className='absolute right-3.5 top-1/2 -translate-y-1/2 text-emerald-400' size={18} />
              )}
              {(emailStatus === 'taken' || emailStatus === 'invalid') && (
                <AlertCircle className='absolute right-3.5 top-1/2 -translate-y-1/2 text-red-400' size={18} />
              )}
            </div>
            {emailMessage && (
              <p className={`text-xs px-1 ${
                emailStatus === 'available' ? 'text-emerald-300' : 'text-red-300'
              }`}>
                {emailMessage}
              </p>
            )}
          </div>

          {/* Password */}
          <div className='relative group'>
            <Lock className='absolute left-4 top-1/2 -translate-y-1/2 text-white/60 group-focus-within:text-white transition-colors' size={20} />
            <input
              type={showPassword ? 'text' : 'password'}
              name='password'
              placeholder='Password'
              value={formData.password}
              onChange={handleChange}
              required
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

          {/* Confirm Password */}
          <div className='relative group'>
            <Lock className='absolute left-4 top-1/2 -translate-y-1/2 text-white/60 group-focus-within:text-white transition-colors' size={20} />
            <input
              type={showConfirmPassword ? 'text' : 'password'}
              name='confirm_password'
              placeholder='Confirm Password'
              value={formData.confirm_password}
              onChange={handleChange}
              required
              className='w-full bg-white/5 border border-white/30 rounded-xl py-3.5 pl-12 pr-12 text-white placeholder-white/50 focus:outline-none focus:border-white/80 focus:bg-white/10 transition-all'
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-white/60 hover:text-white transition-colors cursor-pointer"
            >
              {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>

          {/* Actions */}
          <div className='w-full flex flex-col gap-3 mt-1'>
            <button
              type="submit"
              disabled={loading || isGoogleLoading || emailStatus === 'taken'}
              className='w-full py-3.5 bg-gradient-to-r from-[#E85D04] to-[#F48C06] hover:brightness-110 text-white rounded-xl font-semibold transition shadow-lg active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer'
            >
              {loading ? 'Creating Account...' : 'Sign Up'}
            </button>

            <div className="flex items-center gap-3 my-0.5">
              <div className="flex-1 h-px bg-white/20" />
              <span className="text-xs text-white/60 font-medium uppercase">or</span>
              <div className="flex-1 h-px bg-white/20" />
            </div>

            <GoogleAuthButton
              onSuccessToken={handleGoogleSuccess}
              onError={(msg) => showToast('error', 'Google Sign-Up', msg)}
              disabled={loading}
              isLoading={isGoogleLoading}
            />

            <p className='text-white/70 text-sm text-center mt-1'>
              Already have an account? <button
                type='button'
                className='text-white font-semibold hover:underline hover:text-white/90 cursor-pointer'
                onClick={onSwitchToLogin}
              >
                Login
              </button>
            </p>
          </div>
        </form>

      </div>
    </div>
  );
}

export default SignUpModal;
