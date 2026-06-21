import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <header className="px-6 lg:px-12 py-6 flex items-center justify-between z-10 relative">
        <div className="flex items-center gap-3">
          <img src="/logo.svg" alt="HeritageConnect" className="w-10 h-10 rounded-md" />
          <span className="font-serif font-bold text-2xl text-primary tracking-tight">HeritageConnect</span>
        </div>
        <div className="flex items-center gap-4">
          <Button variant="ghost" asChild className="text-primary hover:text-primary hover:bg-primary/10">
            <Link href="/sign-in">Sign In</Link>
          </Button>
          <Button asChild className="bg-primary text-primary-foreground hover:bg-primary/90">
            <Link href="/sign-up">Start Your Tree</Link>
          </Button>
        </div>
      </header>
      
      <main className="flex-1 flex flex-col items-center justify-center relative overflow-hidden px-6 text-center">
        {/* Decorative background elements */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none opacity-20">
          <div className="absolute -top-[20%] -left-[10%] w-[70%] h-[70%] rounded-full blur-3xl bg-secondary" />
          <div className="absolute top-[40%] -right-[20%] w-[60%] h-[80%] rounded-full blur-3xl bg-primary" />
        </div>

        <div className="max-w-4xl relative z-10 space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-1000">
          <h1 className="text-5xl md:text-7xl font-serif font-bold leading-tight text-foreground">
            Preserve your legacy.<br/>
            <span className="text-primary italic">Connect your generations.</span>
          </h1>
          
          <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            A deeply intimate platform to discover your roots, document your lineage, and build a living archive of your family's history spanning centuries.
          </p>
          
          <div className="pt-8">
            <Button size="lg" asChild className="bg-primary text-primary-foreground hover:bg-primary/90 text-lg px-8 py-6 rounded-full shadow-lg shadow-primary/20 transition-all hover:scale-105">
              <Link href="/sign-up">Begin Your Journey</Link>
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}