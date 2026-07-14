"use client";

import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { ShieldCheck, ShieldOff, Ban, CheckCircle2 } from "lucide-react";
import { useAuth } from "../../../context/AuthContext";

interface AdminUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  disabled: boolean;
  admin: boolean;
  createdAt: string;
  lastSignIn: string;
}

export default function AdminUsersPage() {
  const { user } = useAuth();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyUid, setBusyUid] = useState<string | null>(null);

  const load = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const idToken = await user.getIdToken();
      const res = await fetch("/api/admin/users", { headers: { Authorization: `Bearer ${idToken}` } });
      const data = await res.json();
      setUsers(data.users ?? []);
    } catch {
      toast.error("Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const patchUser = async (uid: string, body: { admin?: boolean; disabled?: boolean }) => {
    if (!user) return;
    setBusyUid(uid);
    try {
      const idToken = await user.getIdToken();
      const res = await fetch(`/api/admin/users/${uid}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${idToken}` },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      setUsers((prev) => prev.map((u) => (u.uid === uid ? { ...u, ...body } : u)));
      toast.success("User updated");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update user");
    } finally {
      setBusyUid(null);
    }
  };

  return (
    <div>
      <h1 className="font-display text-3xl mb-8">Users</h1>

      <div className="bg-white border border-line rounded-xl2 overflow-hidden">
        {loading ? (
          <p className="p-8 text-center text-ink/50">Loading users…</p>
        ) : users.length === 0 ? (
          <p className="p-8 text-center text-ink/50">No users yet.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-sand text-left text-ink/50">
              <tr>
                <th className="p-4 font-medium">User</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium">Role</th>
                <th className="p-4 font-medium">Joined</th>
                <th className="p-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.uid} className="border-t border-line">
                  <td className="p-4">
                    <p className="font-medium">{u.displayName || "—"}</p>
                    <p className="text-ink/50 text-xs">{u.email}</p>
                  </td>
                  <td className="p-4">
                    <span
                      className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                        u.disabled ? "bg-red-50 text-red-500" : "bg-green-50 text-green-600"
                      }`}
                    >
                      {u.disabled ? "Disabled" : "Active"}
                    </span>
                  </td>
                  <td className="p-4">
                    <span
                      className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                        u.admin ? "bg-plum/10 text-plum" : "bg-sand text-ink/50"
                      }`}
                    >
                      {u.admin ? "Admin" : "Customer"}
                    </span>
                  </td>
                  <td className="p-4 text-ink/50">
                    {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "—"}
                  </td>
                  <td className="p-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        disabled={busyUid === u.uid}
                        onClick={() => patchUser(u.uid, { admin: !u.admin })}
                        title={u.admin ? "Revoke admin" : "Make admin"}
                        className="p-2 rounded-lg hover:bg-sand disabled:opacity-40"
                      >
                        {u.admin ? (
                          <ShieldOff size={16} className="text-ink/60" />
                        ) : (
                          <ShieldCheck size={16} className="text-plum" />
                        )}
                      </button>
                      <button
                        disabled={busyUid === u.uid}
                        onClick={() => patchUser(u.uid, { disabled: !u.disabled })}
                        title={u.disabled ? "Enable user" : "Disable user"}
                        className="p-2 rounded-lg hover:bg-sand disabled:opacity-40"
                      >
                        {u.disabled ? (
                          <CheckCircle2 size={16} className="text-green-600" />
                        ) : (
                          <Ban size={16} className="text-red-500" />
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
