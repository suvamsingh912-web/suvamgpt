"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { motion } from "framer-motion";
import { Sidebar } from "@/components/layout/sidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check, CreditCard, Zap, ArrowRight, Download } from "lucide-react";
import Link from "next/link";

const plans = [
  {
    name: "Free",
    price: "$0",
    description: "Perfect for getting started",
    features: [
      "100 messages/day",
      "3 AI models",
      "Basic file uploads",
      "5MB file limit",
    ],
    current: true,
    color: "from-gray-500 to-gray-600",
  },
  {
    name: "Pro",
    price: "$20",
    description: "For power users",
    features: [
      "Unlimited messages",
      "All AI models",
      "Advanced file analysis",
      "50MB file limit",
      "Web search",
      "Image generation",
      "Custom agents",
    ],
    current: false,
    color: "from-purple-600 to-blue-600",
  },
  {
    name: "Enterprise",
    price: "$99",
    description: "For teams",
    features: [
      "Everything in Pro",
      "Unlimited uploads",
      "Team features",
      "API access",
      "Dedicated support",
    ],
    current: false,
    color: "from-blue-600 to-cyan-600",
  },
];

const usageStats = [
  { label: "Messages Used", value: "0 / 100", percentage: 0 },
  { label: "Storage Used", value: "0 MB / 50 MB", percentage: 0 },
  { label: "Files Uploaded", value: "0", percentage: 0 },
];

export default function BillingPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/login");
    }
  }, [status, router]);

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!session) return null;

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <main className="lg:pl-64">
        <div className="p-4 lg:p-8 max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h1 className="text-3xl font-bold text-white mb-2">Billing</h1>
            <p className="text-gray-400">
              Manage your subscription and usage
            </p>
          </motion.div>

          {/* Current Plan */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mb-8"
          >
            <Card className="border-white/5">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <div className="flex items-center space-x-2 mb-1">
                      <h2 className="text-lg font-semibold text-white">
                        Current Plan
                      </h2>
                      <Badge>Free</Badge>
                    </div>
                    <p className="text-sm text-gray-500">
                      You are on the Free plan
                    </p>
                  </div>
                  <Button>
                    Upgrade to Pro <ArrowRight className="ml-2 w-4 h-4" />
                  </Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {usageStats.map((stat, index) => (
                    <div key={index} className="p-4 rounded-lg bg-white/5">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-400">{stat.label}</span>
                        <span className="text-sm text-gray-500">{stat.value}</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-purple-500 to-blue-500"
                          style={{ width: `${stat.percentage}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Plans */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8"
          >
            {plans.map((plan, index) => (
              <Card
                key={index}
                className={`border-white/5 ${
                  plan.current ? "ring-1 ring-purple-500/30" : ""
                }`}
              >
                <CardContent className="p-6">
                  <div className="mb-4">
                    <h3 className="text-lg font-semibold text-white mb-1">
                      {plan.name}
                    </h3>
                    <div className="text-3xl font-bold text-white mb-1">
                      {plan.price}
                      <span className="text-sm text-gray-500 font-normal">/mo</span>
                    </div>
                    <p className="text-sm text-gray-500">{plan.description}</p>
                  </div>
                  <ul className="space-y-2 mb-6">
                    {plan.features.map((feature, i) => (
                      <li key={i} className="flex items-start space-x-2">
                        <Check className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
                        <span className="text-sm text-gray-300">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Button
                    variant={plan.current ? "outline" : "default"}
                    className="w-full"
                    disabled={plan.current}
                  >
                    {plan.current ? "Current Plan" : "Upgrade"}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </motion.div>

          {/* Payment History */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="border-white/5">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg">Payment History</CardTitle>
                    <CardDescription>
                      View your past invoices and payments
                    </CardDescription>
                  </div>
                  <Button variant="outline" size="sm">
                    <Download className="w-4 h-4 mr-2" />
                    Download All
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <CreditCard className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                  <p className="text-gray-500">No payment history yet</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
