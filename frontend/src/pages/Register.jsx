import { useEffect, useState } from 'react'
import toast from "react-hot-toast"
import { Link, useNavigate } from "react-router"
import { useAuthStore } from "../store/useAuthStore.js"
import { MessageCircleIcon, LockIcon, MailIcon, UserIcon, LoaderIcon, Eye, EyeOff } from "lucide-react";
import BorderAnimatedContainer from "../components/BorderAnimatedContainer";
import { axiosInstance } from "../lib/axios.js";


function Register() {

  const [formData, setFormData] = useState({ userName: "", email: "", password: "", confirmPassword: "" })
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [registrationAllowed, setRegistrationAllowed] = useState(null)
  const [registrationStatusError, setRegistrationStatusError] = useState(false)
  const { signup, isSigningUp } = useAuthStore()
  const navigate = useNavigate()

  useEffect(() => {
    let isMounted = true

    axiosInstance.get("/auth/registration-status")
      .then((response) => {
        if (isMounted) {
          setRegistrationAllowed(response.data.data.registrationAllowed)
        }
      })
      .catch((error) => {
        console.error("Error checking registration status:", error)
        if (isMounted) {
          setRegistrationStatusError(true)
        }
      })

    return () => {
      isMounted = false
    }
  }, [])

  const checkPasswordsMatch = () => formData.password === formData.confirmPassword

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!checkPasswordsMatch()) {
      toast.error("Passwords do not match")
      return
    }

    const signupSucceeded = await signup({
      username: formData.userName,
      email: formData.email,
      password: formData.password,
    })

    if (signupSucceeded) {
      navigate("/login", { replace: true })
    }
  }

  if (registrationAllowed !== true) {
    const statusMessage = registrationStatusError
      ? "Unable to check registration status. Please try again later."
      : "New account registration is currently disabled."

    return (
      <div className="w-full flex items-center justify-center p-4 bg-slate-900">
        <div className="relative w-full max-w-lg">
          <BorderAnimatedContainer>
            <div className="w-full p-8 text-center">
              <MessageCircleIcon className="w-12 h-12 mx-auto text-slate-400 mb-4" />
              <h2 className="text-2xl font-bold text-slate-200 mb-2">
                {registrationStatusError ? "Registration unavailable" : "Registration is closed"}
              </h2>
              <p className="text-slate-400">{statusMessage}</p>
              <Link to="/login" className="auth-link mt-6 inline-block">
                Return to login
              </Link>
            </div>
          </BorderAnimatedContainer>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full flex items-center justify-center p-4 bg-slate-900">
      <div className="relative w-full max-w-6xl h-auto">
        <BorderAnimatedContainer>
          <div className="w-full flex flex-col md:flex-row">
            {/* FORM CLOUMN - LEFT SIDE */}
            <div className="md:w-1/2 p-8 flex items-center justify-center md:border-r border-slate-600/30">
              <div className="w-full max-w-md">
                {/* HEADING TEXT */}
                <div className="text-center mb-8">
                  <MessageCircleIcon className="w-12 h-12 mx-auto text-slate-400 mb-4" />
                  <h2 className="text-2xl font-bold text-slate-200 mb-2">Create Account</h2>
                  <p className="text-slate-400">Sign up for a new account</p>
                </div>

                {/* FORM */}
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* USER NAME */}
                  <div>
                    <label className="auth-input-label">User Name</label>
                    <div className="relative">
                      <UserIcon className="auth-input-icon" />

                      <input
                        type="text"
                        value={formData.userName}
                        onChange={(e) => setFormData({ ...formData, userName: e.target.value })}
                        className="input"
                        placeholder="tharanan"
                      />
                    </div>
                  </div>

                  {/* EMAIL INPUT */}
                  <div>
                    <label className="auth-input-label">Email</label>
                    <div className="relative">
                      <MailIcon className="auth-input-icon" />

                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="input"
                        placeholder="tharanan@webchat.app"
                      />
                    </div>
                  </div>

                  {/* PASSWORD INPUT */}
                  <div>
                    <label className="auth-input-label">Password</label>
                    <div className="relative">
                      <LockIcon className="auth-input-icon" />

                      <input
                        type={showPassword ? "text" : "password"}
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        className="input pr-12"
                        placeholder="Enter your password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                        aria-label={showPassword ? "Hide password" : "Show password"}
                      >
                        {showPassword ? <Eye className="size-5" /> : <EyeOff className="size-5" />}
                      </button>
                    </div>
                  </div>

                  {/* CONFIRM PASSWORD INPUT */}
                  <div>
                    <label className="auth-input-label">Confirm Password</label>
                    <div className="relative">
                      <LockIcon className="auth-input-icon" />

                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        value={formData.confirmPassword}
                        onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                        className="input pr-12"
                        placeholder="Enter your password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                        aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                      >
                        {showConfirmPassword ? <Eye className="size-5" /> : <EyeOff className="size-5" />}
                      </button>
                    </div>
                  </div>

                  {/* SUBMIT BUTTON */}
                  <button className="auth-btn" type="submit" disabled={isSigningUp}>
                    {isSigningUp ? (
                      <LoaderIcon className="w-full h-5 animate-spin text-center" />
                    ) : (
                      "Create Account"
                    )}
                  </button>
                </form>

                <div className="mt-6 text-center">
                  <Link to="/login" className="auth-link">
                    Already have an account? Login
                  </Link>
                </div>
              </div>
            </div>

            {/* FORM ILLUSTRATION - RIGHT SIDE */}
            <div className="hidden md:w-1/2 md:flex items-center justify-center p-6 bg-gradient-to-bl from-slate-800/20 to-transparent">
              <div>
                <img
                  src="/signup.png"
                  alt="People using mobile devices"
                  className="w-full h-auto object-contain"
                />
                <div className="mt-6 text-center">
                  <h3 className="text-xl font-medium text-cyan-400">Start Your Journey Today</h3>

                  <div className="mt-4 flex justify-center gap-4">
                    <span className="auth-badge">Free</span>
                    <span className="auth-badge">Easy Setup</span>
                    <span className="auth-badge">Private</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </BorderAnimatedContainer>
      </div>
    </div>
  );
}

export default Register
