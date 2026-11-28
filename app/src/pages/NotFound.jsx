import { PawPrint } from "lucide-react";
import { Button } from "../components/ui";

export default function NotFound() {
  return (
    <div className="container-x flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <PawPrint size={64} className="animate-wag text-carrot" />
      <h1 className="mt-6 font-display text-6xl font-semibold">This page ran off</h1>
      <p className="mt-3 text-lg text-pebble">We've looked under every blanket. Let's go back somewhere familiar.</p>
      <div className="mt-8 flex gap-3"><Button to="/">Home</Button><Button to="/pets" variant="outline">Meet the animals</Button></div>
    </div>
  );
}
