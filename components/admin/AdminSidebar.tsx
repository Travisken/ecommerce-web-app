"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  LayoutDashboard,
  Package,
  Users,
  ArrowLeft,
  X,
  ShoppingBag,
} from "lucide-react";

type Props = {
  open: boolean;
  onClose: () => void;
};

const links = [
  {
    href: "/admin",
    label: "Dashboard",
    icon: LayoutDashboard,
    exact: true,
  },
  {
    href: "/admin/products",
    label: "Products",
    icon: Package,
  },
  {
    href: "/admin/users",
    label: "Users",
    icon: Users,
  },
];

export default function AdminSidebar({ open, onClose }: Props) {
  const pathname = usePathname();

  return (
    <aside
      className={`
fixed top-0 left-0 z-50
h-screen w-64
bg-ink text-white
transition-transform duration-300
flex flex-col

${open ? "translate-x-0" : "-translate-x-full"}

lg:translate-x-0
`}
    >
      {/* Header */}

      <div className="h-16 border-b border-white/10 px-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ShoppingBag size={24} />

          <div>
            <h2 className="font-bold text-lg">MAISON</h2>

            <p className="text-[10px] uppercase tracking-widest text-white/50">
              Admin Panel
            </p>
          </div>
        </div>

        <button onClick={onClose} className="lg:hidden">
          <X size={22} />
        </button>
      </div>

      {/* Navigation */}

      <nav className="flex-1 overflow-y-auto py-6 px-4">
        <div className="space-y-2">
          {links.map(({ href, label, icon: Icon, exact }) => {
            const active = exact
              ? pathname === href
              : pathname.startsWith(href);

            return (
              <Link
                key={href}
                href={href}
                className={`
flex items-center gap-3
rounded-xl
px-4
py-3
transition-all

${
  active
    ? "bg-white text-ink font-semibold"
    : "text-white/70 hover:bg-white/10 hover:text-white"
}
`}
              >
                <Icon size={18} />

                {label}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Footer */}

      <div className="border-t border-white/10 p-4">
        <Link
          href="/"
          className="flex items-center gap-3 rounded-xl px-4 py-3 text-white/70 hover:bg-white/10 hover:text-white transition"
        >
          <ArrowLeft size={18} />
          Back to Store
        </Link>
      </div>
    </aside>
  );
}
