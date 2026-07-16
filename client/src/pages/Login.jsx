import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Activity, Eye, EyeOff, Package, Wrench, Building2,
  ArrowLeftRight, BarChart3, QrCode
} from 'lucide-react';

const features = [
  {
    icon: Package,
    title: 'Asset Tracking',
    desc: 'Real-time tracking of all medical equipment and devices',
  },
  {
    icon: Wrench,
    title: 'Maintenance Management',
    desc: 'Schedule and monitor preventive and corrective maintenance',
  },
  {
    icon: Building2,
    title: 'Department Organization',
    desc: 'Organize assets by departments with detailed information',
  },
  {
    icon: ArrowLeftRight,
    title: 'Smart Allocation',
    desc: 'Efficiently allocate and track asset movements',
  },
  {
    icon: BarChart3,
    title: 'Advanced Analytics',
    desc: 'Comprehensive dashboards and detailed reports',
  },
  {
    icon: QrCode,
    title: 'QR Code Tracking',
    desc: 'Generate and download QR codes for easy identification',
  },
];

export default function Login() {
  const [form, setForm] = useState({ email: 'admin@hospital.com', password: 'admin123' });
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await login(form.email, form.password);
      navigate('/');
    } catch {
      setError('Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-white">
      {/* Left Side: Info Section (Blue gradient background) - Desktop Only */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-blue-900 via-blue-800 to-blue-900 text-white p-8 lg:p-12 flex-col justify-center">
        <div className="max-w-md">
          {/* Branding */}
          <div className="mb-12">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center shadow-lg">
                <Activity className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold">MedTrack</h1>
                <p className="text-blue-200 text-sm">Asset Management</p>
              </div>
            </div>
          </div>

          {/* Tagline */}
          <h2 className="text-3xl font-bold mb-3 leading-tight">
            Hospital Inventory & Asset Management
          </h2>
          <p className="text-blue-200 mb-12 text-sm leading-relaxed">
            Streamline your hospital's medical equipment management with real-time tracking, maintenance scheduling, and comprehensive analytics.
          </p>

          {/* Features List */}
          <div className="space-y-4">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <div key={feature.title} className="flex gap-4">
                  <div className="w-10 h-10 bg-blue-500/30 rounded-lg flex items-center justify-center shrink-0 border border-blue-400/50">
                    <Icon className="w-5 h-5 text-blue-200" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-semibold text-sm">{feature.title}</h3>
                    <p className="text-blue-200 text-xs">{feature.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Footer note */}
          <p className="text-blue-300 text-xs mt-12 italic">
            A Final Year Project showcasing modern hospital asset management practices.
          </p>
        </div>
      </div>

      {/* Right Side: Sign-In Form + Info on Mobile */}
      <div className="w-full lg:w-1/2 bg-white flex flex-col justify-center p-4 sm:p-6 lg:p-12">
        <div className="w-full max-w-md mx-auto">
          {/* Mobile Header */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-4 justify-center lg:justify-start">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                <Activity className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-800">MedTrack</h1>
                <p className="text-slate-600 text-xs">Hospital Inventory & Asset Management</p>
              </div>
            </div>
          </div>

          {/* Mobile Features Grid - Only on mobile */}
          <div className="lg:hidden mb-8 grid grid-cols-2 gap-3">
            {features.slice(0, 4).map((feature) => {
              const Icon = feature.icon;
              return (
                <div key={feature.title} className="bg-slate-50 rounded-lg p-3 border border-slate-200 text-center">
                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                    <Icon className="w-4 h-4 text-blue-600" />
                  </div>
                  <p className="text-xs font-semibold text-slate-800">{feature.title}</p>
                </div>
              );
            })}
          </div>

          {/* Sign-In Form */}
          <div className="bg-slate-50 rounded-xl p-6 sm:p-8 border border-slate-200">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-800 mb-2">Welcome Back</h2>
            <p className="text-slate-600 text-sm mb-8">Sign in to continue your journey</p>

            {error && (
              <div className="bg-red-50 text-red-600 text-sm px-4 py-3 rounded-lg mb-6 border border-red-200">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="label text-slate-700 font-semibold text-xs">EMAIL</label>
                <input
                  type="email"
                  className="input text-sm bg-white"
                  placeholder="Enter your email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="label text-slate-700 font-semibold text-xs">PASSWORD</label>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    className="input text-sm bg-white pr-10"
                    placeholder="Enter your password"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 text-white py-2.5 sm:py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:opacity-60 mt-6"
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>

            {/* Demo Credentials */}
            <div className="mt-6 p-4 bg-white rounded-lg border border-slate-200">
              <p className="text-xs font-bold text-slate-600 mb-3 uppercase tracking-wide">Quick Demo Access</p>
              <div className="space-y-2">
                <div>
                  <p className="text-xs text-slate-500">Email</p>
                  <p className="text-sm font-medium text-slate-800">admin@hospital.com</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Password</p>
                  <p className="text-sm font-medium text-slate-800">admin123</p>
                </div>
              </div>
            </div>
          </div>

          {/* Mobile Footer */}
          <p className="text-center text-xs text-slate-500 mt-6 lg:hidden italic">
            A Final Year Project showcasing modern hospital asset management.
          </p>
        </div>
      </div>
    </div>
  );
}
