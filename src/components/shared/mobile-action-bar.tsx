export default function MobileActionBar({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* Desktop: inline */}
      <div className="hidden md:flex gap-3 pt-4">{children}</div>
      {/* Mobile: sticky bottom */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-background/95 backdrop-blur border-t border-border px-4 py-3 flex gap-2">
        {children}
      </div>
    </>
  );
}