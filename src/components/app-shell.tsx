import { ReactNode } from 'react';
export function AppShell({ topbar, sidebar, children, footer }:{
  topbar?: ReactNode; sidebar?: ReactNode; children: ReactNode; footer?: ReactNode
}) {
  return (
    <div className="grid h-dvh grid-rows-[auto,1fr]">
      {topbar && <header className="border-b bg-white">{topbar}</header>}
      <div className="grid grid-cols-[auto,1fr] overflow-hidden">
        {sidebar && <aside className="h-full w-[260px] overflow-auto border-r bg-white">{sidebar}</aside>}
        <main className="h-full overflow-auto bg-slate-50 p-4">{children}</main>
      </div>
      {footer && <footer className="border-t bg-white">{footer}</footer>}
    </div>
  );
}
export default AppShell;
