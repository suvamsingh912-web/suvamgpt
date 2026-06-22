"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Sidebar } from "@/components/layout/sidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Bell,
  Shield,
  Palette,
  Globe,
  Key,
  Users,
  ChevronRight,
  Moon,
  Sun,
  Monitor,
} from "lucide-react";
import { useUIStore } from "@/store/ui-store";

const settingsSections = [
  {
    id: "appearance",
    title: "Appearance",
    description: "Customize the look and feel",
    icon: Palette,
  },
  {
    id: "notifications",
    title: "Notifications",
    description: "Manage notification preferences",
    icon: Bell,
  },
  {
    id: "privacy",
    title: "Privacy & Security",
    description: "Control your privacy settings",
    icon: Shield,
  },
  {
    id: "api-keys",
    title: "API Keys",
    description: "Manage your API keys",
    icon: Key,
  },
  {
    id: "language",
    title: "Language & Region",
    description: "Set your preferences",
    icon: Globe,
  },
];

export default function SettingsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { theme, setTheme } = useUIStore();
  const [activeSection, setActiveSection] = useState("appearance");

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
            <h1 className="text-3xl font-bold text-white mb-2">Settings</h1>
            <p className="text-gray-400">
              Manage your account settings and preferences
            </p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Sidebar */}
            <div className="space-y-1">
              {settingsSections.map((section) => (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(section.id)}
                  className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm transition-all ${
                    activeSection === section.id
                      ? "bg-purple-600/20 text-purple-300 border border-purple-500/20"
                      : "text-gray-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <section.icon className="w-4 h-4" />
                  <div className="text-left">
                    <div className="font-medium">{section.title}</div>
                    <div className="text-xs text-gray-500">
                      {section.description}
                    </div>
                  </div>
                </button>
              ))}
            </div>

            {/* Content */}
            <div className="lg:col-span-3">
              <Card className="border-white/5">
                <CardHeader>
                  <CardTitle className="text-lg">
                    {settingsSections.find((s) => s.id === activeSection)?.title}
                  </CardTitle>
                  <CardDescription>
                    {settingsSections.find((s) => s.id === activeSection)?.description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {activeSection === "appearance" && (
                    <>
                      <div>
                        <label className="block text-sm text-white font-medium mb-3">
                          Theme
                        </label>
                        <div className="grid grid-cols-3 gap-3">
                          {[
                            { value: "dark", label: "Dark", icon: Moon },
                            { value: "light", label: "Light", icon: Sun },
                            { value: "system", label: "System", icon: Monitor },
                          ].map((t) => (
                            <button
                              key={t.value}
                              onClick={() => setTheme(t.value as any)}
                              className={`flex items-center justify-center space-x-2 p-3 rounded-lg border text-sm transition-all ${
                                theme === t.value
                                  ? "bg-purple-600/20 border-purple-500/30 text-purple-300"
                                  : "bg-white/5 border-white/10 text-gray-400 hover:border-white/20"
                              }`}
                            >
                              <t.icon className="w-4 h-4" />
                              <span>{t.label}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm text-white font-medium mb-3">
                          Message Display
                        </label>
                        <div className="space-y-2">
                          <label className="flex items-center space-x-3 p-3 rounded-lg bg-white/5 border border-white/10">
                            <input
                              type="checkbox"
                              defaultChecked
                              className="w-4 h-4 rounded border-gray-600 text-purple-600 focus:ring-purple-500"
                            />
                            <span className="text-sm text-gray-300">
                              Show markdown formatting
                            </span>
                          </label>
                          <label className="flex items-center space-x-3 p-3 rounded-lg bg-white/5 border border-white/10">
                            <input
                              type="checkbox"
                              defaultChecked
                              className="w-4 h-4 rounded border-gray-600 text-purple-600 focus:ring-purple-500"
                            />
                            <span className="text-sm text-gray-300">
                              Enable code syntax highlighting
                            </span>
                          </label>
                          <label className="flex items-center space-x-3 p-3 rounded-lg bg-white/5 border border-white/10">
                            <input
                              type="checkbox"
                              defaultChecked
                              className="w-4 h-4 rounded border-gray-600 text-purple-600 focus:ring-purple-500"
                            />
                            <span className="text-sm text-gray-300">
                              Show message timestamps
                            </span>
                          </label>
                        </div>
                      </div>
                    </>
                  )}

                  {activeSection === "privacy" && (
                    <>
                      <div>
                        <label className="block text-sm text-white font-medium mb-3">
                          Data & Privacy
                        </label>
                        <div className="space-y-2">
                          <label className="flex items-center space-x-3 p-3 rounded-lg bg-white/5 border border-white/10">
                            <input
                              type="checkbox"
                              defaultChecked
                              className="w-4 h-4 rounded border-gray-600 text-purple-600 focus:ring-purple-500"
                            />
                            <span className="text-sm text-gray-300">
                              Allow AI training on my conversations
                            </span>
                          </label>
                          <label className="flex items-center space-x-3 p-3 rounded-lg bg-white/5 border border-white/10">
                            <input
                              type="checkbox"
                              defaultChecked
                              className="w-4 h-4 rounded border-gray-600 text-purple-600 focus:ring-purple-500"
                            />
                            <span className="text-sm text-gray-300">
                              Share anonymous usage data
                            </span>
                          </label>
                        </div>
                      </div>
                      <div>
                        <h4 className="text-sm text-white font-medium mb-2">
                          Data Export
                        </h4>
                        <p className="text-sm text-gray-500 mb-3">
                          Download all your data including conversations and settings.
                        </p>
                        <Button variant="outline">Export My Data</Button>
                      </div>
                    </>
                  )}

                  {activeSection === "api-keys" && (
                    <div className="text-center py-8">
                      <Key className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                      <p className="text-gray-500 mb-4">
                        No API keys generated yet.
                      </p>
                      <Button>
                        <Key className="w-4 h-4 mr-2" />
                        Generate API Key
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
