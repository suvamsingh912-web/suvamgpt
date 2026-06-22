"use client";

import { motion } from "framer-motion";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { Bot, AlertTriangle, ArrowLeft, RefreshCw, ShieldAlert, Link2, Ban, Settings } from "lucide-react";

const errorConfig: Record<string, { title: string; message: string; icon: typeof Bot; action: string }> = {
  OAuthSignin: {
    title: "Sign In Cancelled",
    message: "You closed the sign-in window before completing the process. Please try again.",
    icon: ArrowLeft,
    action: "Try Again",
  },
  OAuthCallback: {
    title: "Sign In Failed",
    message: "There was an issue processing your sign-in request from the provider. This could be a temporary issue.",
    icon: RefreshCw,
    action: "Try Again",
  },
  OAuthAccountNotLinked: {
    title: "Account Already Exists",
    message: "An account with this email already exists using a different sign-in method. Please sign in using your original method.",
    icon: Link2,
    action: "Go to Sign In",
  },
  AccessDenied: {
    title: "Access Denied",
    message: "You denied the permission request during sign-in. We need your basic profile info to create your account.",
    icon: Ban,
    action: "Try Again",
  },
  Configuration: {
    title: "Configuration Error",
    message: "There's a server configuration issue. The OAuth provider may not be set up correctly. Please contact support.",
    icon: Settings,
    action: "Go Home",
  },
};

const defaultError = {
  title: "Authentication Error",
  message: "Something went wrong during sign-in. Please try again or contact support if the issue persists.",
  icon: AlertTriangle,
  action: "Try Again",
};

function ErrorContent() {
  const searchParams = useSearchParams();
  const errorCode = searchParams.get("error") || "";
  const config = errorConfig[errorCode] || defaultError;
  const Icon = config.icon;

  const handleRetry = () => {
    window.location.href = "/auth/login";
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center space-x-2 mb-6">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center">
              <Bot className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold text-white">SuvamGPT</span>
          </Link>
        </div>

        <motion.div
          initial={{ scale: 0.9 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
        >
          <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-8 text-center">
            <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mx-auto mb-6">
              <Icon className="w-8 h-8 text-red-400" />
            </div>

            <h1 className="text-2xl font-bold text-white mb-3">{config.title}</h1>
            <p className="text-gray-400 mb-2">{config.message}</p>

            {errorCode && (
              <div className="mt-4 mb-6 inline-flex items-center space-x-2 px-3 py-1.5 rounded-full bg-gray-800/50 border border-white/5">
                <ShieldAlert className="w-3.5 h-3.5 text-gray-500" />
                <span className="text-xs text-gray-500 font-mono">Error: {errorCode}</span>
              </div>
            )}
          </div>
        </motion.div>

        <div className="mt-6 space-y-3">
          <Button
            onClick={handleRetry}
            className="w-full h-11"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            {config.action}
          </Button>

          <Link href="/">
            <Button
              variant="outline"
              className="w-full h-11"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Button>
          </Link>
        </div>

        <p className="text-center text-gray-500 text-sm mt-6">
          Need help?{" "}
          <Link
            href="/contact"
            className="text-purple-400 hover:text-purple-300"
          >
            Contact Support
          </Link>
        </p>
      </motion.div>
    </div>
  );
}

export default function AuthErrorPage() {
  return (
    <Suspense>
      <ErrorContent />
    </Suspense>
  );
}
