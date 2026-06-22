"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Bot,
  Mail,
  MessageSquare,
  Check,
  ArrowRight,
  Building2,
  Shield,
  Headphones,
} from "lucide-react";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, company, message }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to send message");
      }
      setSent(true);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-gray-900/80 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-white">SuvamGPT</span>
            </Link>
            <Link href="/auth/signup">
              <Button size="sm">Get Started</Button>
            </Link>
          </div>
        </div>
      </nav>

      <main className="pt-24 pb-16 px-4">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-16"
          >
            <div className="inline-flex items-center space-x-2 px-4 py-2 rounded-full bg-purple-600/10 border border-purple-600/20 mb-6">
              <Building2 className="w-4 h-4 text-purple-400" />
              <span className="text-sm text-purple-300">Enterprise</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-4">
              Talk to Our Sales Team
            </h1>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              Get a customized solution for your organization with dedicated
              support, SLA guarantees, and enterprise-grade security.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
            {/* Contact Form */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card className="border-white/10 bg-gray-900/50">
                <CardHeader>
                  <CardTitle>Send us a message</CardTitle>
                  <CardDescription>
                    Fill out the form and we&apos;ll get back to you within 24
                    hours.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {error && (
                <p className="text-red-400 text-sm mb-4">{error}</p>
              )}
              {sent ? (
                    <div className="text-center py-12">
                      <div className="w-14 h-14 rounded-full bg-green-500/10 border border-green-500/20 flex items-center justify-center mx-auto mb-4">
                        <Check className="w-7 h-7 text-green-400" />
                      </div>
                      <h3 className="text-lg font-semibold text-white mb-2">
                        Message Sent!
                      </h3>
                      <p className="text-gray-400 mb-6">
                        Our team will review your inquiry and reach out shortly.
                      </p>
                      <Link href="/">
                        <Button variant="outline">
                          Back to Home <ArrowRight className="ml-2 w-4 h-4" />
                        </Button>
                      </Link>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} className="space-y-4">
                      <div>
                        <label className="block text-sm text-gray-400 mb-1.5">
                          Name *
                        </label>
                        <Input
                          placeholder="John Doe"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm text-gray-400 mb-1.5">
                          Email *
                        </label>
                        <Input
                          type="email"
                          placeholder="john@company.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm text-gray-400 mb-1.5">
                          Company
                        </label>
                        <Input
                          placeholder="Acme Inc."
                          value={company}
                          onChange={(e) => setCompany(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="block text-sm text-gray-400 mb-1.5">
                          Message *
                        </label>
                        <Textarea
                          placeholder="Tell us about your needs..."
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          rows={5}
                          required
                        />
                      </div>
                      <Button
                        type="submit"
                        className="w-full h-11"
                        disabled={loading}
                      >
                        {loading ? (
                          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <>
                            Send Message <ArrowRight className="ml-2 w-4 h-4" />
                          </>
                        )}
                      </Button>
                    </form>
                  )}
                </CardContent>
              </Card>
            </motion.div>

            {/* Enterprise Features */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="space-y-6"
            >
              <Card className="border-white/5">
                <CardContent className="p-6">
                  <div className="flex items-start space-x-4">
                    <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center flex-shrink-0">
                      <Shield className="w-6 h-6 text-purple-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-white mb-1">
                        Enterprise-Grade Security
                      </h3>
                      <p className="text-gray-400 text-sm">
                        SOC 2 compliant, encryption at rest and in transit,
                        SSO/SAML, and role-based access control.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-white/5">
                <CardContent className="p-6">
                  <div className="flex items-start space-x-4">
                    <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center flex-shrink-0">
                      <Headphones className="w-6 h-6 text-blue-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-white mb-1">
                        Dedicated Support
                      </h3>
                      <p className="text-gray-400 text-sm">
                        Priority support with a dedicated account manager,
                        guaranteed response times, and 24/7 assistance.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-white/5">
                <CardContent className="p-6">
                  <div className="flex items-start space-x-4">
                    <div className="w-12 h-12 rounded-xl bg-green-500/10 border border-green-500/20 flex items-center justify-center flex-shrink-0">
                      <Building2 className="w-6 h-6 text-green-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-white mb-1">
                        Custom Solutions
                      </h3>
                      <p className="text-gray-400 text-sm">
                        Custom AI agents, on-premise deployment, white-labeling,
                        API rate limits, and tailored pricing.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-white/5 bg-gradient-to-br from-purple-600/5 to-blue-600/5">
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold text-white mb-3">
                    Enterprise Plan Highlights
                  </h3>
                  <ul className="space-y-3">
                    {[
                      "Unlimited messages and file uploads",
                      "All AI models including private deployments",
                      "Custom AI agent development",
                      "Team collaboration & workspaces",
                      "Full API access with dedicated endpoints",
                      "99.9% SLA guarantee",
                      "Annual pricing available at 20% discount",
                    ].map((feature, i) => (
                      <li key={i} className="flex items-start space-x-3">
                        <Check className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                        <span className="text-gray-300 text-sm">
                          {feature}
                        </span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <div className="text-center">
                <p className="text-gray-500 text-sm mb-2">
                  Prefer email? Reach us directly at
                </p>
                <a
                  href="mailto:sales@suvamgpt.com"
                  className="inline-flex items-center space-x-2 text-purple-400 hover:text-purple-300 transition-colors"
                >
                  <Mail className="w-4 h-4" />
                  <span className="font-medium">sales@suvamgpt.com</span>
                </a>
              </div>
            </motion.div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <p className="text-gray-500 text-sm">
            &copy; {new Date().getFullYear()} SuvamGPT. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
