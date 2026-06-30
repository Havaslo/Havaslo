import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";

function App() {
  return (
    <>
      <TooltipProvider>
        <main>{/* Insert code here */}</main>
      </TooltipProvider>
      <Toaster />
    </>
  );
}

export default App;
