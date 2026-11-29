import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { loginUser } from "../../services/authService.js";

function Login({ onLoginSuccess }) {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const data = await loginUser(email, password);

      if (data.success) {
        onLoginSuccess(data.staff);
      } else {
        setError(data.message || "Login failed");
      }
    } catch (error) {
      setError(
        error.response?.data?.message || "Unable to login. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F3F5F8] flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-5xl min-h-[580px] bg-white rounded-2xl shadow-xl overflow-hidden grid grid-cols-1 md:grid-cols-2">
        {/* Left Branding Section */}
        <div className="hidden md:flex flex-col justify-between bg-[#102A35] p-12 text-white relative overflow-hidden">
          <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-[#0D7C72]/30" />
          <div className="absolute -bottom-32 -left-20 w-96 h-96 rounded-full bg-[#0D7C72]/20" />

          <div className="relative z-10">
            <h1 className="text-3xl font-bold tracking-tight">Vidhya Arun</h1>
            <p className="text-[#5CC5B5] tracking-[0.3em] text-sm mt-1">
              FINANCE
            </p>
          </div>

          <div className="relative z-10">
            <div className="w-16 h-1 bg-[#16A394] rounded-full mb-7" />

            <h2 className="text-4xl font-semibold leading-tight">
              Manage your
              <br />
              finances with
              <br />
              confidence.
            </h2>

            <p className="text-gray-300 mt-6 leading-7 max-w-sm">
              A simple and organised way to manage customers, loans and
              collections — all in one place.
            </p>

            <div className="mt-12 bg-white/10 border border-white/10 rounded-xl p-6">
              <p className="text-gray-300 text-sm">Finance Management</p>
              <p className="text-2xl font-semibold mt-2">
                Simple. Secure. Organised.
              </p>
            </div>
          </div>

          <p className="relative z-10 text-gray-400 text-xs">
            © 2026 Vidhya Arun Finance. All rights reserved.
          </p>
        </div>

        {/* Right Login Section */}
        <div className="flex flex-col justify-center px-7 py-12 sm:px-12 lg:px-16">
          <div className="md:hidden mb-10">
            <h1 className="text-2xl font-bold text-[#102A35]">Vidhya Arun</h1>
            <p className="text-[#0D7C72] tracking-[0.3em] text-xs mt-1">
              FINANCE
            </p>
          </div>

          <div className="max-w-md w-full mx-auto">
            <div className="mb-9">
              <p className="text-[#0D7C72] font-semibold text-sm mb-3">
                WELCOME BACK
              </p>

              <h2 className="text-3xl font-bold text-[#111827]">
                Sign in to your account
              </h2>

              <p className="text-gray-500 mt-3 text-sm">
                Enter your credentials to access your dashboard.
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-6">
              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-[#111827] mb-2">
                  Email Address
                </label>

                <input
                  type="email"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full h-12 px-4 border border-gray-300 rounded-lg outline-none text-sm text-gray-800 placeholder:text-gray-400 focus:border-[#0D7C72] focus:ring-2 focus:ring-[#0D7C72]/10"
                />
              </div>

              {/* Password */}
              <div>
                <label className="block text-sm font-medium text-[#111827] mb-2">
                  Password
                </label>

                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full h-12 px-4 pr-12 border border-gray-300 rounded-lg outline-none text-sm text-gray-800 placeholder:text-gray-400 focus:border-[#0D7C72] focus:ring-2 focus:ring-[#0D7C72]/10"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#0D7C72] transition"
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? (
                      <EyeOff size={20} strokeWidth={1.8} />
                    ) : (
                      <Eye size={20} strokeWidth={1.8} />
                    )}
                  </button>
                </div>
              </div>

              {/* Error Message */}
              {error && (
                <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">
                  {error}
                </p>
              )}

              {/* Forgot Password */}
              <div className="flex justify-end">
                <button
                  type="button"
                  className="text-sm font-medium text-[#0D7C72] hover:underline"
                  onClick={() =>
                    alert("Forgot password feature will be added later.")
                  }
                >
                  Forgot password?
                </button>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full h-12 bg-[#0D7C72] hover:bg-[#09665E] disabled:opacity-60 text-white font-semibold rounded-lg transition"
              >
                {loading ? "Signing in..." : "Sign In"}
              </button>
            </form>

            <div className="mt-10 pt-6 border-t border-gray-100 text-center">
              <p className="text-xs text-gray-400">
                Secure access to Vidhya Arun Finance
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
