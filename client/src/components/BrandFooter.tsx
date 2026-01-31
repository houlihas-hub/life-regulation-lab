import lrlLogo from "@/assets/lrl-logo.jpeg";

export function BrandFooter() {
  const currentYear = new Date().getFullYear();
  
  return (
    <footer className="border-t border-border bg-muted/30 py-6 px-4 mt-auto">
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img 
              src={lrlLogo} 
              alt="Life Regulation Lab" 
              className="h-8 w-auto object-contain"
            />
            <span className="text-sm text-muted-foreground">
              Regulation for real life
            </span>
          </div>
          
          <div className="text-xs text-muted-foreground text-center sm:text-right max-w-md">
            <p className="mb-1">
              &copy; {currentYear} Life Regulation Lab&trade;. All rights reserved.
            </p>
            <p className="text-[10px] leading-tight opacity-75">
              For personal use only. The LRL Loop System&trade; may not be reproduced or used 
              in professional, clinical, coaching, or commercial settings without a valid licence.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}

export function CompactBrandFooter() {
  return (
    <div className="text-center py-4 text-xs text-muted-foreground border-t border-border mt-8">
      <p>&copy; {new Date().getFullYear()} Life Regulation Lab&trade; &middot; Regulation for real life</p>
    </div>
  );
}
