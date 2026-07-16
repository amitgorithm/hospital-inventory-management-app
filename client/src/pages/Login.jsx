import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Activity, Eye, EyeOff, Package, Wrench, Building2,
  ArrowLeftRight, BarChart3, QrCode, Download
} from 'lucide-react';

const features = [
  {
    icon: Package,
    title: 'Asset Management',
    desc: 'Track and manage all hospital medical equipment and assets with detailed information and status updates.',
  },
  {
    icon: Wrench,
    title: 'Maintenance Records',
    desc: 'Schedule, monitor, and document preventive and corrective maintenance for all equipment.',
  },
  {
    icon: Building2,
    title: 'Department Management',
    desc: 'Organize assets by departments with head contact information and asset distribution tracking.',
  },
  {
    icon: ArrowLeftRight,
    title: 'Asset Allocation',
    desc: 'Allocate available assets to departments and track allocation history and returns.',
  },
  {
    icon: BarChart3,
    title: 'Analytics & Reports',
    desc: 'Generate comprehensive reports with visual dashboards showing asset status, warranty alerts, and maintenance trends.',
  },
  {
    icon: QrCode,
    title: 'QR Code Tracking',
    desc: 'Generate and download QR codes for easy asset identification and tracking.',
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
    <div className="min-h-screen bg-slate-50">
      {/* Hero / Info Section */}
      <div className="bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 text-white px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
        <div className="max-w-7xl mx-auto">
          {/* Logo + headline */}
          <div className="text-center mb-12 sm:mb-16">
            <div className="w-14 h-14 sm:w-16 sm:h-16 bg-blue-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
              <Activity className="w-7 h-7 sm:w-8 sm:h-8 text-white" />
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-3 sm:mb-4">MedTrack</h1>
            <p className="text-base sm:text-lg text-blue-200 mb-6">Hospital Inventory & Asset Management System</p>
            <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">
              Streamline your hospital's medical equipment management with real-time tracking, maintenance scheduling, and comprehensive analytics.
            </p>
          </div>

          {/* Problem + Solution */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 mb-12 sm:mb-16">
            <div className="bg-white/10 backdrop-blur rounded-xl p-6 sm:p-8 border border-white/20">
              <h3 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4">The Problem</h3>
              <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
                Hospitals struggle with tracking medical equipment across departments, managing maintenance schedules, monitoring warranty expiries, and generating accurate asset reports. Manual processes lead to lost equipment, missed maintenance, and inefficient resource allocation.
              </p>
            </div>
            <div className="bg-blue-500/20 backdrop-blur rounded-xl p-6 sm:p-8 border border-blue-400/30">
              <h3 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4">The Solution</h3>
              <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
                MedTrack provides a centralized platform to manage all medical assets. Track equipment status in real-time, automate maintenance scheduling, receive warranty alerts, allocate assets efficiently, and access detailed analytics—all from a single, intuitive dashboard.
              </p>
            </div>
          </div>

          {/* Features Grid */}
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-center mb-10 sm:mb-12">Key Features</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {features.map((feature) => {
                const Icon = feature.icon;
                return (
                  <div
                    key={feature.title}
                    className="bg-white/10 backdrop-blur rounded-lg p-5 sm:p-6 border border-white/20 hover:bg-white/15 transition-colors"
                  >
                    <div className="flex items-start gap-3 sm:gap-4">
                      <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-500 rounded-lg flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-semibold text-sm sm:text-base mb-1 sm:mb-2">{feature.title}</h3>
                        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{feature.desc}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Login Form Section */}
      <div className="px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
        <div className="max-w-md mx-auto">
          <div className="bg-white rounded-2xl shadow-xl p-6 sm:p-8 border border-slate-100">
            <h2 className="text-xl sm:text-2xl font-semibold text-slate-800 mb-6 sm:mb-8 text-center">Sign in to your account</h2>

            {error && (
              <div className="bg-red-50 text-red-600 text-sm px-4 py-3 rounded-lg mb-4 border border-red-200">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
              <div>
                <label className="label">Email Address</label>
                <input
                  type="email"
                  className="input"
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
                    className="input pr-10"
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
                className="w-full bg-blue-600 text-white py-2.5 sm:py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-60"
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>

            {/* Demo Credentials */}
            <div className="mt-6 sm:mt-8 p-4 sm:p-5 bg-slate-50 rounded-lg border border-slate-200">
              <p className="text-xs font-semibold text-slate-600 mb-2 flex items-center gap-1.5">
                <Download className="w-3.5 h-3.5" /> Demo Credentials
              </p>
              <p className="text-xs text-slate-600 mb-1">Email: <span className="font-medium">admin@hospital.com</span></p>
              <p className="text-xs text-slate-600">Password: <span className="font-medium">admin123</span></p>
            </div>
          </div>

          {/* Footer note */}
          <p className="text-center text-xs sm:text-sm text-slate-500 mt-6 sm:mt-8">
            A Final Year Project demonstrating modern hospital asset management.
          </p>
        </div>
      </div>
    </div>
  );
}
