import { Store } from "lucide-react";

// AppNav is kept for compatibility but not rendered in the apology app.
export default function AppNav() {
  return (
    <header className="border-b border-border bg-card">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-2 font-bold text-xl">
            <Store className="w-6 h-6" />
            <span>Smart Retail POS</span>
          </div>
        </div>
      </div>
    </header>
  );
}
