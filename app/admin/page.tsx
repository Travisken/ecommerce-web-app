"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Package, Users, DollarSign, TrendingUp } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

interface Stats {
  productCount: number;
  userCount: number;
}

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loadingStats, setLoadingStats] = useState(true);

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      try {
        const idToken = await user.getIdToken();
        const [productsRes, usersRes] = await Promise.all([
          fetch("/api/admin/products", { headers: { Authorization: `Bearer ${idToken}` } }),
          fetch("/api/admin/users", { headers: { Authorization: `Bearer ${idToken}` } }),
        ]);
        const products = await productsRes.json();
        const users = await usersRes.json();
        setStats({
          productCount: products.products?.length ?? 0,
          userCount: users.users?.length ?? 0,
        });
      } catch (e) {
        console.error("Failed to load admin stats", e);
      } finally {
        setLoadingStats(false);
      }
    };
    load();
  }, [user]);

  const cards = [
    { label: "Products", value: stats?.productCount ?? "—", icon: Package, href: "/admin/products" },
    { label: "Users", value: stats?.userCount ?? "—", icon: Users, href: "/admin/users" },
    { label: "Revenue", value: "See Orders in Firestore", icon: DollarSign, href: null },
    { label: "Growth", value: "Coming soon", icon: TrendingUp, href: null },
  ];

  return (
    <div>
      <h1 className="font-display text-3xl mb-8">Dashboard</h1>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
        {cards.map(({ label, value, icon: Icon, href }) => {
          const content = (
            <div className="bg-white border border-line rounded-xl2 p-6 h-full">
              <Icon size={20} className="text-plum mb-4" />
              <p className="text-2xl font-display">{loadingStats && href ? "…" : value}</p>
              <p className="text-sm text-ink/50 mt-1">{label}</p>
            </div>
          );
          return href ? (
            <Link key={label} href={href}>
              {content}
            </Link>
          ) : (
            <div key={label}>{content}</div>
          );
        })}
      </div>

      <div className="mt-10 bg-white border border-line rounded-xl2 p-6">
        <h2 className="font-semibold mb-3">Quick actions</h2>
        <div className="flex gap-3 flex-wrap">
          <Link href="/admin/products/new" className="bg-ink text-white px-5 py-2.5 rounded-full text-sm font-medium">
            Add a product
          </Link>
          <Link href="/admin/users" className="border border-line px-5 py-2.5 rounded-full text-sm font-medium">
            Manage users
          </Link>
        </div>
      </div>
    </div>
  );
}
