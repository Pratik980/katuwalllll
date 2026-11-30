export default function Footer() {
  return (
    <footer className="fixed bottom-0 right-0 left-0 z-20 border-t border-slate-200 bg-white/95 py-2 px-4 text-center text-xs text-slate-600 backdrop-blur-md shadow-xs lg:left-72">
      <div className="mx-auto flex flex-col items-center justify-center leading-tight">
        <p className="font-medium text-slate-700">
          © 2026 Katuwal Bansha. All Rights Reserved.
        </p>
        <p className="text-[11px] text-slate-500 mt-0.5">
          Powered by
        </p>
        <p className="text-[11px] font-semibold text-emerald-800">
          NDS Software
        </p>
      </div>
    </footer>
  );
}
