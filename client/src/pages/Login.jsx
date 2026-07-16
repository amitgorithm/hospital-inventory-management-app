import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Activity, Eye, EyeOff, Package, Wrench, Building2,
  ArrowLeftRight, BarChart3, QrCode, X
} from 'lucide-react';

const features = [
  { icon: Package, title: 'Asset Tracking' },
  { icon: Wrench, title: 'Maintenance' },
  { icon: Building2, title: 'Departments' },
  { icon: ArrowLeftRight, title: 'Allocations' },
  { icon: BarChart3, title: 'Analytics' },
  { icon: QrCode, title: 'QR Codes' },
];

export default function Login() {
  const [form, setForm] = useState({ email: 'admin@hospital.com', password: 'admin123' });
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showFormModal, setShowFormModal] = useState(false);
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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-100 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="w-8 h-8 sm:w-9 sm:h-9 bg-blue-600 rounded-lg flex items-center justify-center">
              <Activity className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
            </div>
            <h1 className="text-lg sm:text-xl font-bold text-slate-800">MedTrack</h1>
          </div>
          <button
            onClick={() => setShowFormModal(true)}
            className="px-4 py-2 bg-blue-600 text-white text-sm sm:text-base font-medium rounded-lg hover:bg-blue-700 transition-colors"
          >
            Sign In
          </button>
        </div>
      </header>

      {/* Main Content — on desktop, sidebar takes 384px on the right */}
      <main className="px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20 lg:pr-96">
        {/* Headline */}
        <div className="text-center mb-12 sm:mb-16">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 mb-3 sm:mb-4">
            Hospital Inventory & Asset Management
          </h2>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto">
            Centralized platform to track medical equipment, manage maintenance, monitor warranties, and access real-time analytics.
          </p>
        </div>

        {/* Info + Features Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 lg:gap-16 mb-12 sm:mb-16">
          {/* Left: Problem & Solution (concise) */}
          <div className="space-y-6">
            <div className="bg-white rounded-xl p-6 sm:p-7 border border-slate-200 shadow-sm">
              <h3 className="font-semibold text-slate-900 text-base sm:text-lg mb-2">The Challenge</h3>
              <p className="text-sm text-slate-600">
                Hospitals struggle with tracking dispersed medical equipment, managing maintenance schedules, monitoring warranty expiries, and generating accurate asset reports.
              </p>
            </div>
            <div className="bg-blue-50 rounded-xl p-6 sm:p-7 border border-blue-100 shadow-sm">
              <h3 className="font-semibold text-slate-900 text-base sm:text-lg mb-2">The Solution</h3>
              <p className="text-sm text-slate-600">
                MedTrack streamlines asset management with real-time tracking, automated maintenance alerts, warranty monitoring, smart allocation, and actionable analytics—all in one intuitive dashboard.
              </p>
            </div>
          </div>

          {/* Right: Quick Features */}
          <div>
            <h3 className="font-semibold text-slate-900 text-base sm:text-lg mb-4 sm:mb-6">Key Features</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {features.map((feature) => {
                const Icon = feature.icon;
                return (
                  <div
                    key={feature.title}
                    className="bg-white rounded-lg p-4 border border-slate-200 hover:shadow-md transition-shadow text-center"
                  >
                    <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                      <Icon className="w-4 h-4 text-blue-600" />
                    </div>
                    <p className="text-xs sm:text-sm font-medium text-slate-800">{feature.title}</p>
                  </div>
                );
              })}
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-6 italic">
              A Final Year Project showcasing modern hospital asset management practices.
            </p>
          </div>
        </div>
      </main>

      {/* Sign In Modal (for both mobile trigger + always visible on desktop via media query) */}
      {showFormModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowFormModal(false)} />
          <div className="relative bg-white rounded-2xl shadow-xl p-6 sm:p-8 w-full max-w-sm">
            <button
              onClick={() => setShowFormModal(false)}
              className="absolute top-4 right-4 p-1 text-slate-400 hover:text-slate-600"
            >
              <X className="w-5 h-5" />
            </button>
            <SignInForm
              form={form}
              setForm={setForm}
              showPass={showPass}
              setShowPass={setShowPass}
              error={error}
              loading={loading}
              handleSubmit={handleSubmit}
            />
          </div>
        </div>
      )}

      {/* Sign In Form — always visible on desktop (lg+) */}
      <div className="hidden lg:block fixed bottom-0 right-0 top-16 w-96 bg-white border-l border-slate-200 overflow-y-auto p-8 shadow-lg">
        <SignInForm
          form={form}
          setForm={setForm}
          showPass={showPass}
          setShowPass={setShowPass}
          error={error}
          loading={loading}
          handleSubmit={handleSubmit}
        />
      </div>
    </div>
  );
}

function SignInForm({ form, setForm, showPass, setShowPass, error, loading, handleSubmit }) {
  return (
    <>
      <h2 className="text-lg sm:text-xl font-semibold text-slate-800 mb-6">Sign in to your account</h2>

      {error && (
        <div className="bg-red-50 text-red-600 text-xs sm:text-sm px-3 sm:px-4 py-2 sm:py-3 rounded-lg mb-4 border border-red-200">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label">Email Address</label>
          <input
            type="email"
            className="input text-sm"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
        </div>
        <div>
          <label className="label">Password</label>
          <div className="relative">
            <input
              type={showPass ? 'text' : 'password'}
              className="input text-sm pr-10"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />
            <button
              type="button"
              onClick={() => setShowPass(!showPass)}
              className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
            >
              {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white py-2.5 text-sm sm:text-base rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-60"
        >
          {loading ? 'Signing in...' : 'Sign In'}
        </button>
      </form>

      <div className="mt-5 p-3 sm:p-4 bg-slate-50 rounded-lg border border-slate-200">
        <p className="text-[11px] sm:text-xs font-semibold text-slate-600 mb-2">Demo Credentials</p>
        <p className="text-[11px] sm:text-xs text-slate-600 mb-1">
          Email: <span className="font-medium">admin@hospital.com</span>
        </p>
        <p className="text-[11px] sm:text-xs text-slate-600">
          Password: <span className="font-medium">admin123</span>
        </p>
      </div>
    </>
  );
}
