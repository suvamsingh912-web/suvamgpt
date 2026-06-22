"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Sidebar } from "@/components/layout/sidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Brain,
  Plus,
  Settings,
  Globe,
  Code2,
  FileText,
  Search,
  MessageSquare,
  Trash2,
  Play,
  Edit3,
} from "lucide-react";
import { AVAILABLE_MODELS } from "@/types";

interface Agent {
  id: string;
  name: string;
  description: string;
  systemPrompt: string;
  model: string;
  temperature: number;
  tools: string[];
  isPublic: boolean;
}

const defaultTools = [
  { id: "web_search", name: "Web Search", icon: Search },
  { id: "code_interpreter", name: "Code Interpreter", icon: Code2 },
  { id: "file_analysis", name: "File Analysis", icon: FileText },
  { id: "image_gen", name: "Image Generation", icon: Globe },
];

export default function AgentsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [agents, setAgents] = useState<Agent[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [editingAgent, setEditingAgent] = useState<Agent | null>(null);

  // Form state
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [systemPrompt, setSystemPrompt] = useState("");
  const [model, setModel] = useState("gpt-4o");
  const [temperature, setTemperature] = useState(0.7);
  const [selectedTools, setSelectedTools] = useState<string[]>([]);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/login");
    }
  }, [status, router]);

  const resetForm = () => {
    setName("");
    setDescription("");
    setSystemPrompt("");
    setModel("gpt-4o");
    setTemperature(0.7);
    setSelectedTools([]);
    setEditingAgent(null);
  };

  const handleCreate = () => {
    const newAgent: Agent = {
      id: `agent-${Date.now()}`,
      name,
      description,
      systemPrompt,
      model,
      temperature,
      tools: selectedTools,
      isPublic: false,
    };

    if (editingAgent) {
      setAgents((prev) =>
        prev.map((a) => (a.id === editingAgent.id ? newAgent : a))
      );
    } else {
      setAgents((prev) => [...prev, newAgent]);
    }

    resetForm();
    setShowCreate(false);
  };

  const handleEdit = (agent: Agent) => {
    setEditingAgent(agent);
    setName(agent.name);
    setDescription(agent.description);
    setSystemPrompt(agent.systemPrompt);
    setModel(agent.model);
    setTemperature(agent.temperature);
    setSelectedTools(agent.tools);
    setShowCreate(true);
  };

  const handleDelete = (id: string) => {
    setAgents((prev) => prev.filter((a) => a.id !== id));
  };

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
            className="flex items-center justify-between mb-8"
          >
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">AI Agents</h1>
              <p className="text-gray-400">
                Create and manage custom AI agents with specific instructions
              </p>
            </div>
            <Button onClick={() => { resetForm(); setShowCreate(true); }}>
              <Plus className="w-4 h-4 mr-2" />
              Create Agent
            </Button>
          </motion.div>

          {agents.length === 0 ? (
            <Card className="border-white/5">
              <CardContent className="py-16 text-center">
                <Brain className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-white mb-2">
                  No agents yet
                </h3>
                <p className="text-gray-500 mb-6 max-w-md mx-auto">
                  Create custom AI agents with specialized instructions and tools
                  for different tasks.
                </p>
                <Button onClick={() => { resetForm(); setShowCreate(true); }}>
                  <Plus className="w-4 h-4 mr-2" />
                  Create Your First Agent
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {agents.map((agent, index) => (
                <motion.div
                  key={agent.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="border-white/5 hover:border-purple-500/30 transition-all group">
                    <CardContent className="p-5">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
                            <Brain className="w-5 h-5 text-white" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-white">
                              {agent.name}
                            </h3>
                            <p className="text-sm text-gray-500">
                              {agent.description}
                            </p>
                          </div>
                        </div>
                        <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => router.push(`/chat?agent=${agent.id}`)}
                            className="p-1.5 text-gray-500 hover:text-white transition-colors"
                          >
                            <Play className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleEdit(agent)}
                            className="p-1.5 text-gray-500 hover:text-white transition-colors"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(agent.id)}
                            className="p-1.5 text-gray-500 hover:text-red-400 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <Badge variant="secondary">
                          {AVAILABLE_MODELS.find((m) => m.id === agent.model)?.name || agent.model}
                        </Badge>
                        {agent.tools.map((tool) => (
                          <Badge key={tool} variant="outline">
                            {tool}
                          </Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}

          {/* Create/Edit Agent Dialog */}
          <Dialog open={showCreate} onOpenChange={(open) => { setShowCreate(open); if (!open) resetForm(); }}>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>
                  {editingAgent ? "Edit Agent" : "Create Agent"}
                </DialogTitle>
                <DialogDescription>
                  Configure your custom AI agent with specific instructions and tools.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1.5">
                    Name
                  </label>
                  <Input
                    placeholder="e.g., Code Reviewer"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-1.5">
                    Description
                  </label>
                  <Input
                    placeholder="A brief description of this agent"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-1.5">
                    System Prompt
                  </label>
                  <Textarea
                    placeholder="You are a helpful assistant specialized in..."
                    value={systemPrompt}
                    onChange={(e) => setSystemPrompt(e.target.value)}
                    rows={4}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-gray-400 mb-1.5">
                      Model
                    </label>
                    <select
                      value={model}
                      onChange={(e) => setModel(e.target.value)}
                      className="w-full h-10 rounded-lg border border-white/10 bg-white/5 px-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                    >
                      {AVAILABLE_MODELS.map((m) => (
                        <option key={m.id} value={m.id} className="bg-gray-900">
                          {m.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm text-gray-400 mb-1.5">
                      Temperature ({temperature})
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="2"
                      step="0.1"
                      value={temperature}
                      onChange={(e) => setTemperature(parseFloat(e.target.value))}
                      className="w-full h-2 rounded-lg appearance-none bg-white/10 cursor-pointer"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-2">
                    Tools
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {defaultTools.map((tool) => (
                      <button
                        key={tool.id}
                        onClick={() =>
                          setSelectedTools((prev) =>
                            prev.includes(tool.id)
                              ? prev.filter((t) => t !== tool.id)
                              : [...prev, tool.id]
                          )
                        }
                        className={`inline-flex items-center space-x-2 px-3 py-1.5 rounded-lg text-sm transition-all ${
                          selectedTools.includes(tool.id)
                            ? "bg-purple-600/20 text-purple-300 border border-purple-500/20"
                            : "bg-white/5 text-gray-400 border border-white/10 hover:border-white/20"
                        }`}
                      >
                        <tool.icon className="w-3.5 h-3.5" />
                        <span>{tool.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => { setShowCreate(false); resetForm(); }}
                >
                  Cancel
                </Button>
                <Button onClick={handleCreate}>
                  {editingAgent ? "Save Changes" : "Create Agent"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </main>
    </div>
  );
}
