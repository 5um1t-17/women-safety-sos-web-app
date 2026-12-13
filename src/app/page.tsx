import Hero from "@/components/Hero";
import Features from "@/components/Features";
import Navigation from "@/components/Navigation";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50">
      <Navigation />
      <Hero />
      <Features />
    </div>
  );
}