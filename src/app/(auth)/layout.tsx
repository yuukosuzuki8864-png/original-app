export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#fcfdf9] bg-[radial-gradient(ellipse_at_top,_#eaf5e6_0%,_#fcfdf9_55%)]">
      {children}
    </div>
  );
}
