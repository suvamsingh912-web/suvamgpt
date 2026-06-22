"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { Sidebar } from "@/components/layout/sidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  MessageSquare,
  FileText,
  Image,
  Search,
  Brain,
  Code2,
  ArrowRight,
  Sparkles,
  Clock,
  TrendingUp,
  Zap,
} from "lucide-react";

const quickActions = [
  {
    title: "New Chat",
    description: "Start a conversation with AI",
    icon: MessageSquare,
    href: "/chat",
    color: "from-purple-500 to-purple-600",
  },
  {
    title: "Analyze File",
    description: "Upload and analyze documents",
    icon: FileText,
    href: "/chat",
    color: "from-blue-500 to-blue-600",
  },
  {
    title: "Generate Image",
    description: "Create images with DALL-E 3",
    icon: Image,
    href: "/chat",
    color: "from-pink-500 to-pink-600",
  },
  {
    title: "Search Web",
    description: "Search the internet with AI",
    icon: Search,
    href: "/chat",
    color: "from-cyan-500 to-cyan-600",
  },
  {
    title: "Create Agent",
    description: "Build a custom AI agent",
    icon: Brain,
    href: "/agents",
    color: "from-violet-500 to-violet-600",
  },
  {
    title: "Generate Code",
    description: "Write code with AI assistance",
    icon: Code2,
    href: "/chat",
    color: "from-green-500 to-green-600",
  },
];

const stats = [
  {
    label: "Total Conversations",
    value: "0",
    icon: MessageSquare,
    color: "text-purple-400",
  },
  {
    label: "Messages Sent",
    value: "0",
    icon: TrendingUp,
    color: "text-blue-400",
  },
  {
    label: "Files Analyzed",
    value: "0",
    icon: FileText,
    color: "text-green-400",
  },
  {
    label: "Credits Used",
    value: "0",
    icon: Zap,
    color: "text-yellow-400",
  },
];

export default function DashboardPage() {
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
        <div className="p-4 lg:p-8 max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h1 className="text-3xl font-bold text-white mb-2">
              Welcome back, {session.user?.name || "User"}
            </h1>
            <p className="text-gray-400">
              Here&apos;s what&apos;s happening with your AI workspace
            </p>
          </motion.div>

          {/* Stats Grid */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8"
          >
            {stats.map((stat, index) => (
              <Card key={index} className="border-white/5">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <stat.icon className={`w-5 h-5 ${stat.color}`} />
                    <span className="text-xs text-gray-500">
                      <Clock className="w-3 h-3 inline mr-1" />
                      All time
                    </span>
                  </div>
                  <div className="text-2xl font-bold text-white">
                    {stat.value}
                  </div>
                  <div className="text-sm text-gray-500">{stat.label}</div>
                </CardContent>
              </Card>
            ))}
          </motion.div>

          {/* Quick Actions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mb-8"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-white">
                Quick Actions
              </h2>
              <Sparkles className="w-5 h-5 text-purple-400" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {quickActions.map((action, index) => (
                <Link key={index} href={action.href}>
                  <Card className="border-white/5 hover:border-purple-500/30 transition-all duration-300 cursor-pointer group">
                    <CardContent className="p-4 flex items-center space-x-4">
                      <div
                        className={`w-10 h-10 rounded-lg bg-gradient-to-br ${action.color} p-2 flex-shrink-0 group-hover:scale-110 transition-transform`}
                      >
                        <action.icon className="w-full h-full text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm font-semibold text-white">
                          {action.title}
                        </h3>
                        <p className="text-xs text-gray-500 truncate">
                          {action.description}
                        </p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-gray-500 group-hover:text-purple-400 transition-colors" />
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </motion.div>

          {/* Recent Conversations */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="border-white/5">
              <CardHeader>
                <CardTitle className="text-lg">Recent Conversations</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <MessageSquare className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                  <p className="text-gray-500 mb-4">
                    No conversations yet. Start chatting with AI!
                  </p>
                  <Link href="/chat">
                    <Button>
                      Start a Chat <ArrowRight className="ml-2 w-4 h-4" />
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
