'use client'
import { FormInput } from '@/components/formInput'
import { useState } from 'react'
import { faEnvelope, faLock, faPhone, faUser } from "@fortawesome/free-solid-svg-icons";
import { toast } from 'sonner';
import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth';
import Link from 'next/link';

export default function LoginForm() {
    const { setUser } = useAuthStore();
    const [isLogin, setIsLogin] = useState(true);
    const router = useRouter();

    const [loginData, setLoginData] = useState({
        email: '',
        pwd: '123456'
    });
    const [signupData, setSignupData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });
    const handleLoginChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setLoginData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSignupChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSignupData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    };

  const getMapppedRoute = (role: string) => {
    console.log("User role:", role);
    switch (role) {
      case "admin":
        return "/admin/dashboard";
      case "seller":
        return "/seller/dashboard";
      case "store_manager":
        return "/store_manager/dashboard";
      case "super_admin":
        return "/super_admin/dashboard";
      default:
        return "/";
    }
  };

  const loginMutation = useMutation({
    mutationFn: async (credentials: { email: string; password: string }) => {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(credentials),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Login failed");
      return data;
    },
    onSuccess: async () => {
      toast.success("Login successful!");
      try {
        const profileResponse = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/profile`, {
          method: "GET",
          credentials: "include",
        });
        const profileData = await profileResponse.json();
        if (profileResponse.ok && profileData) {
          setUser(profileData);
          localStorage.setItem("userRole", profileData.roles[0]);
          router.push(getMapppedRoute(profileData.roles[0]));
        }
      } catch (error) {
        console.error("Error fetching profile:", error);
      }
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const registerMutation = useMutation({
    mutationFn: async (userData: { name: string; email: string; phone: string; password: string }) => {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/seller`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(userData),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Registration failed");
      return data;
    },
    onSuccess: () => {
      toast.success("Registration successful! Please login.");
      setIsLogin(true);
      setSignupData({ name: "", email: "", phone: "", password: "", confirmPassword: "" });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  
    const handleLoginSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        loginMutation.mutate({ email: loginData.email, password: loginData.pwd });
    };

    const handleSignupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (signupData.password !== signupData.confirmPassword) return toast.error("Passwords do not match!");
    if (signupData.password.length < 6) return toast.error("Password must be at least 6 characters long!");

    registerMutation.mutate({
        name: signupData.name,
        email: signupData.email,
        phone: signupData.phone,
        password: signupData.password,
    });
    };

    return (
        <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl shadow-brand-900/10 border border-brand-100 dark:border-gray-700 p-6 md:p-10">
            <div className="text-center mb-8">
                <h1 className="text-3xl font-bold text-brand-700 dark:text-brand-400 mb-2">
                    {isLogin ? "Welcome Back" : "Create Account"}
                </h1>
                <p className="text-gray-500 dark:text-gray-400 text-sm">Please enter your details to continue</p>
            </div>
            <div className="flex gap-2 mb-8 bg-gray-100 dark:bg-gray-700 rounded-xl p-1.5">
              <button
                onClick={() => setIsLogin(true)}
                className={`flex-1 py-2.5 rounded-lg font-bold text-sm transition-all duration-300 ${
                  isLogin ? "bg-brand-600 text-white shadow-lg" : "text-gray-500 dark:text-gray-400 hover:text-brand-600"
                }`}
              >
                Login
              </button>
              <button
                onClick={() => setIsLogin(false)}
                className={`flex-1 py-2.5 rounded-lg font-bold text-sm transition-all duration-300 ${
                  !isLogin ? "bg-brand-600 text-white shadow-lg" : "text-gray-500 dark:text-gray-400 hover:text-brand-600"
                }`}
              >
                Sign Up
              </button>
            </div>

            {isLogin ? (
              <form onSubmit={(e) => e.preventDefault()} className="space-y-5">
                <FormInput
                  label="Email Address"
                  name="email"
                  type="email"
                  icon={faEnvelope}
                  placeholder="you@example.com"
                  value={loginData.email}
                  onChange={handleLoginChange}
                />
                <FormInput
                  label="Password"
                  name="pwd"
                  type="password"
                  icon={faLock}
                  placeholder="••••••••"
                  value={loginData.pwd}
                  onChange={handleLoginChange}
                />
                <div className="flex items-center justify-between pt-1">
                  <label className="flex items-center text-sm text-gray-600 dark:text-gray-400 cursor-pointer">
                    <input type="checkbox" className="w-4 h-4 rounded border-gray-300 text-brand-600 focus:ring-brand-500 mr-2" /> 
                    Remember me
                  </label>
                  <Link href="/forgot-password" className="text-sm font-semibold text-brand-600 dark:text-brand-400 hover:underline">
                    Forgot password?
                  </Link>
                </div>
                <button
                  type="submit" onClick={(e)=>handleLoginSubmit(e)}
                  className="w-full bg-brand-600 hover:bg-brand-700 text-white py-3.5 rounded-xl font-bold transition-all active:scale-[0.98] shadow-lg shadow-brand-600/20 mt-4"
                >
                  Login
                </button>
              </form>
            ) : (
              <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
                <FormInput
                  label="Full Name"
                  name="name"
                  icon={faUser}
                  placeholder="Sukesh Reddy"
                  value={signupData.name}
                  onChange={handleSignupChange}
                />
                <FormInput
                  label="Email Address"
                  name="email"
                  type="email"
                  icon={faEnvelope}
                  placeholder="you@example.com"
                  value={signupData.email}
                  onChange={handleSignupChange}
                />
                <FormInput
                  label="Phone Number"
                  name="phone"
                  type="tel"
                  icon={faPhone}
                  placeholder="+91 9876543210"
                  value={signupData.phone}
                  onChange={handleSignupChange}
                />
                <FormInput
                  label="Password"
                  name="password"
                  type="password"
                  icon={faLock}
                  placeholder="••••••••"
                  value={signupData.password}
                  onChange={handleSignupChange}
                />
                <FormInput
                  label="Confirm Password"
                  name="confirmPassword"
                  type="password"
                  icon={faLock}
                  placeholder="••••••••"
                  value={signupData.confirmPassword}
                  onChange={handleSignupChange}
                />
                <button
                  type="submit" onClick={(e)=> handleSignupSubmit(e)}
                  className="w-full bg-brand-600 hover:bg-brand-700 text-white py-3.5 rounded-xl font-bold transition-all active:scale-[0.98] shadow-lg shadow-brand-600/20 mt-4"
                >
                  Create Account
                </button>
              </form>
            )}
          </div>
    )
}
