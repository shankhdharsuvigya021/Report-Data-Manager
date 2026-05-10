import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Radar, Target, Bell, LineChart, ShieldCheck } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="container mx-auto px-4 h-20 flex items-center justify-between border-b">
        <div className="flex items-center gap-2 text-primary">
          <Radar className="h-8 w-8" />
          <span className="font-serif font-bold text-2xl tracking-tight text-foreground">DealRadar</span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/sign-in">
            <Button variant="ghost" className="hidden sm:inline-flex" data-testid="link-signin-header">Sign In</Button>
          </Link>
          <Link href="/sign-up">
            <Button data-testid="link-signup-header">Get Started</Button>
          </Link>
        </div>
      </header>

      <main className="flex-1 flex flex-col">
        {/* Hero Section */}
        <section className="py-20 sm:py-32 px-4 container mx-auto text-center flex flex-col items-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-muted text-muted-foreground text-sm font-medium mb-8 border">
            <ShieldCheck className="h-4 w-4 text-primary" />
            Free forever — no card required
          </div>
          <h1 className="text-5xl sm:text-7xl font-serif font-bold tracking-tight text-foreground max-w-4xl mb-6">
            Never overpay online again.
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mb-10 leading-relaxed">
            Your personal command center for obsessive deal-hunting. Track prices across the web, set target alerts, and strike when the time is right.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
            <Link href="/sign-up" className="w-full sm:w-auto">
              <Button size="lg" className="w-full text-lg h-14 px-8" data-testid="link-signup-hero">
                Start tracking free
              </Button>
            </Link>
            <Link href="/sign-in" className="w-full sm:w-auto">
              <Button size="lg" variant="outline" className="w-full text-lg h-14 px-8" data-testid="link-signin-hero">
                I have an account
              </Button>
            </Link>
          </div>
        </section>

        {/* How it works */}
        <section className="py-24 bg-muted/30 border-t">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-serif font-bold tracking-tight mb-4">How DealRadar Works</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">Three simple steps to building your ultimate shopping watchlist.</p>
            </div>
            
            <div className="grid sm:grid-cols-3 gap-12 max-w-5xl mx-auto">
              <div className="flex flex-col items-center text-center">
                <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mb-6">
                  <Target className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-bold mb-3">1. Add Products</h3>
                <p className="text-muted-foreground">Paste the URL of any product you want to keep an eye on.</p>
              </div>
              <div className="flex flex-col items-center text-center">
                <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mb-6">
                  <LineChart className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-bold mb-3">2. Set Targets</h3>
                <p className="text-muted-foreground">Define your ideal buying price. We'll monitor the market for you.</p>
              </div>
              <div className="flex flex-col items-center text-center">
                <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mb-6">
                  <Bell className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-bold mb-3">3. Get Alerted</h3>
                <p className="text-muted-foreground">Receive instant notifications when prices drop or items return to stock.</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="py-8 border-t bg-muted/10 text-center text-muted-foreground">
        <div className="container mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Radar className="h-5 w-5 text-primary" />
            <span className="font-serif font-bold tracking-tight">DealRadar</span>
          </div>
          <p className="text-sm">© {new Date().getFullYear()} DealRadar. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}