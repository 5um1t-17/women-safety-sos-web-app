"use client";

import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Shield, Phone, MapPin, Book, Users, Heart, AlertTriangle, Hospital } from "lucide-react";
import Link from "next/link";

const helplines = [
  {
    name: "National Emergency",
    number: "112",
    description: "All-in-one emergency number for Police, Fire, and Ambulance",
    icon: AlertTriangle,
    color: "bg-red-500",
  },
  {
    name: "Police",
    number: "100",
    description: "Police emergency helpline",
    icon: Shield,
    color: "bg-blue-500",
  },
  {
    name: "Women Helpline",
    number: "1091",
    description: "24/7 helpline for women in distress",
    icon: Users,
    color: "bg-purple-500",
  },
  {
    name: "Ambulance",
    number: "102",
    description: "Emergency medical services",
    icon: Hospital,
    color: "bg-green-500",
  },
  {
    name: "Women's Helpline (Domestic Violence)",
    number: "181",
    description: "Support for domestic violence victims",
    icon: Heart,
    color: "bg-pink-500",
  },
  {
    name: "Child Helpline",
    number: "1098",
    description: "Helpline for children in need",
    icon: Users,
    color: "bg-orange-500",
  },
  {
    name: "National Commission for Women",
    number: "7827-170-170",
    description: "NCW helpline for women",
    icon: Users,
    color: "bg-indigo-500",
  },
  {
    name: "Cyber Crime Helpline",
    number: "1930",
    description: "Report cyber crimes and frauds",
    icon: Shield,
    color: "bg-cyan-500",
  },
];

const safetyTips = [
  {
    title: "Share Your Location",
    description: "Always share your live location with trusted contacts when traveling alone, especially during late hours.",
    icon: MapPin,
  },
  {
    title: "Trust Your Instincts",
    description: "If a situation feels unsafe, trust your gut feeling and remove yourself from it immediately.",
    icon: AlertTriangle,
  },
  {
    title: "Stay Connected",
    description: "Keep your phone charged and ensure emergency contacts are easily accessible.",
    icon: Phone,
  },
  {
    title: "Public Transportation Safety",
    description: "Sit near the driver or conductor. Avoid empty compartments and stay alert.",
    icon: Users,
  },
  {
    title: "Avoid Isolated Areas",
    description: "Stick to well-lit, populated areas. Avoid shortcuts through dark or lonely places.",
    icon: MapPin,
  },
  {
    title: "Self-Defense",
    description: "Consider learning basic self-defense techniques and carry safety devices like pepper spray.",
    icon: Shield,
  },
];

const legalRights = [
  {
    title: "Right to File FIR",
    description: "Police cannot refuse to register an FIR. Women can file complaints in any police station regardless of jurisdiction.",
  },
  {
    title: "Zero FIR",
    description: "A Zero FIR can be filed at any police station irrespective of jurisdiction, which will then be transferred to the appropriate station.",
  },
  {
    title: "Police Escort",
    description: "Women can request police escort if they feel unsafe while traveling.",
  },
  {
    title: "Medical Examination",
    description: "Survivor has the right to medical examination by a female doctor or in presence of a female attendant.",
  },
  {
    title: "Free Legal Aid",
    description: "Women from economically weaker sections can avail free legal aid through Legal Services Authority.",
  },
  {
    title: "Right to Privacy",
    description: "Identity of the survivor must be kept confidential at all times during investigation and trial.",
  },
];

export default function ResourcesPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-lg border-b border-purple-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center space-x-2">
              <Shield className="w-8 h-8 text-purple-600" />
              <span className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                SafeHer
              </span>
            </Link>
            <div className="flex items-center space-x-4">
              <Link href="/dashboard">
                <Button className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700">
                  Dashboard
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            Safety <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">Resources</span>
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Essential helpline numbers, safety tips, and legal rights every woman in India should know
          </p>
        </motion.div>

        {/* Emergency Helplines */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-16"
        >
          <h2 className="text-3xl font-bold text-gray-900 mb-8 flex items-center">
            <Phone className="w-8 h-8 mr-3 text-purple-600" />
            Emergency Helpline Numbers
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {helplines.map((helpline, index) => {
              const Icon = helpline.icon;
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ y: -8 }}
                >
                  <Card className="p-6 h-full hover:shadow-xl transition-all duration-300 border-2 hover:border-purple-300">
                    <div className={`w-12 h-12 ${helpline.color} rounded-xl flex items-center justify-center mb-4`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="font-bold text-gray-900 mb-2">{helpline.name}</h3>
                    <p className="text-2xl font-bold text-purple-600 mb-3">{helpline.number}</p>
                    <p className="text-sm text-gray-600 mb-4">{helpline.description}</p>
                    <Button
                      onClick={() => window.open(`tel:${helpline.number}`, "_self")}
                      className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                      size="sm"
                    >
                      <Phone className="w-4 h-4 mr-2" />
                      Call Now
                    </Button>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* Safety Tips */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-16"
        >
          <h2 className="text-3xl font-bold text-gray-900 mb-8 flex items-center">
            <Book className="w-8 h-8 mr-3 text-purple-600" />
            Safety Tips & Guidelines
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {safetyTips.map((tip, index) => {
              const Icon = tip.icon;
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="p-6 h-full hover:shadow-lg transition-all duration-300">
                    <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mb-4">
                      <Icon className="w-6 h-6 text-purple-600" />
                    </div>
                    <h3 className="font-bold text-gray-900 mb-2">{tip.title}</h3>
                    <p className="text-gray-600 text-sm">{tip.description}</p>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* Legal Rights */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-16"
        >
          <h2 className="text-3xl font-bold text-gray-900 mb-8 flex items-center">
            <Shield className="w-8 h-8 mr-3 text-purple-600" />
            Know Your Legal Rights
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {legalRights.map((right, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="p-6 h-full hover:shadow-lg transition-all duration-300 border-l-4 border-purple-600">
                  <h3 className="font-bold text-gray-900 mb-2">{right.title}</h3>
                  <p className="text-gray-600 text-sm">{right.description}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Important Websites */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-16"
        >
          <Card className="p-8 bg-gradient-to-br from-purple-600 to-pink-600 text-white">
            <h2 className="text-3xl font-bold mb-6">Important Websites & Resources</h2>
            <div className="grid md:grid-cols-2 gap-4">
              <a href="http://ncw.nic.in/" target="_blank" rel="noopener noreferrer" className="p-4 bg-white/10 rounded-lg hover:bg-white/20 transition-colors">
                <h3 className="font-semibold mb-1">National Commission for Women</h3>
                <p className="text-sm opacity-90">ncw.nic.in</p>
              </a>
              <a href="https://www.shebox.nic.in/" target="_blank" rel="noopener noreferrer" className="p-4 bg-white/10 rounded-lg hover:bg-white/20 transition-colors">
                <h3 className="font-semibold mb-1">SHe-Box (Sexual Harassment)</h3>
                <p className="text-sm opacity-90">shebox.nic.in</p>
              </a>
              <a href="https://cybercrime.gov.in/" target="_blank" rel="noopener noreferrer" className="p-4 bg-white/10 rounded-lg hover:bg-white/20 transition-colors">
                <h3 className="font-semibold mb-1">Cyber Crime Reporting</h3>
                <p className="text-sm opacity-90">cybercrime.gov.in</p>
              </a>
              <a href="http://nalsa.gov.in/" target="_blank" rel="noopener noreferrer" className="p-4 bg-white/10 rounded-lg hover:bg-white/20 transition-colors">
                <h3 className="font-semibold mb-1">Legal Services Authority</h3>
                <p className="text-sm opacity-90">nalsa.gov.in</p>
              </a>
            </div>
          </Card>
        </motion.div>

        {/* Call to Action */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center"
        >
          <Card className="p-8 bg-white">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Stay Safe, Stay Connected</h2>
            <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
              Download our app, register your emergency contacts, and ensure your safety is just one tap away.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/signup">
                <Button size="lg" className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700">
                  Create Free Account
                </Button>
              </Link>
              <Link href="/dashboard">
                <Button size="lg" variant="outline" className="border-purple-600 text-purple-600 hover:bg-purple-50">
                  Go to Dashboard
                </Button>
              </Link>
            </div>
          </Card>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center text-gray-600">
            <p className="mb-2">
              <strong>Remember:</strong> In an emergency, always call <strong className="text-red-600">112</strong> or <strong className="text-red-600">100</strong>
            </p>
            <p className="text-sm">
              SafeHer - Empowering Women's Safety in India 🇮🇳
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
