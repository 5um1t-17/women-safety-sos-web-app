"use client";

import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";

const features = [
  {
    title: "One-Tap SOS",
    description: "Send instant emergency alerts to your trusted contacts with a single tap. Location and details shared automatically.",
    bgColor: "bg-red-50",
  },
  {
    title: "Live Location Sharing",
    description: "Share your real-time location with family and friends. They can track you until you reach safely.",
    bgColor: "bg-blue-50",
  },
  {
    title: "Emergency Contacts",
    description: "Store and manage trusted contacts who will be notified during emergencies. Quick call access.",
    bgColor: "bg-green-50",
  },
  {
    title: "Nearby Safety",
    description: "Find nearby police stations, hospitals, and safe zones. Get directions instantly when needed.",
    bgColor: "bg-purple-50",
  },
  {
    title: "Community Support",
    description: "Connect with other women in your area. Share experiences, tips, and support each other.",
    bgColor: "bg-orange-50",
  },
  {
    title: "Safety Resources",
    description: "Access helpline numbers, safety guides, legal aid information, and self-defense tips.",
    bgColor: "bg-pink-50",
  },
  {
    title: "Privacy First",
    description: "Your data is encrypted and secure. Control who can see your location and information.",
    bgColor: "bg-indigo-50",
  },
  {
    title: "Instant Response",
    description: "Alerts sent in less than a second. Every moment counts in an emergency situation.",
    bgColor: "bg-yellow-50",
  },
];

export default function Features() {
  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
            Powerful Features for{" "}
            <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              Your Safety
            </span>
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Everything you need to stay safe and connected with your loved ones, all in one place.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => {
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                whileHover={{ y: -8 }}
              >
                <Card className="p-6 h-full border-2 border-transparent hover:border-purple-200 transition-all duration-300 hover:shadow-xl">
                  <h3 className="text-xl font-bold text-gray-900 mb-3">{feature.title}</h3>
                  <p className="text-gray-600 leading-relaxed">{feature.description}</p>
                </Card>
              </motion.div>
            );
          })}
        </div>

        {/* Call to Action */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-16 text-center"
        >
          <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-3xl p-12 text-white">
            <h3 className="text-3xl font-bold mb-4">Ready to Stay Safe?</h3>
            <p className="text-xl mb-8 opacity-90">Join thousands of women who trust SafeHer for their safety</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="/signup"
                className="px-8 py-4 bg-white text-purple-600 rounded-xl font-semibold hover:bg-gray-100 transition-colors"
              >
                Create Free Account
              </a>
              <a
                href="/resources"
                className="px-8 py-4 bg-purple-700 text-white rounded-xl font-semibold hover:bg-purple-800 transition-colors"
              >
                Learn More
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}