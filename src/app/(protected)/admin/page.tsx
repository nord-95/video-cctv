"use client";

import { useEffect, useMemo, useState } from "react";
import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  doc,
  query,
  orderBy,
  limit,
} from "firebase/firestore";
import { useAuth } from "@/context/AuthContext";
import { getFirestoreDb } from "@/lib/firebase";

interface UserRow {
  uid: string;
  email: string | null;
  role: string;
}

interface StreamRow {
  id: string;
  name: string;
  rtspUrl: string;
  assignedUserIds: string[];
}

interface ActivityRow {
  id: string;
  userId: string;
  email?: string;
  streamId?: string;
  action: string;
  createdAt?: { seconds: number; nanoseconds: number };
}

export default function AdminPage() {
  const { user } = useAuth();
  const db = getFirestoreDb();

  const [users, setUsers] = useState<UserRow[]>([]);
  const [streams, setStreams] = useState<StreamRow[]>([]);
  const [logs, setLogs] = useState<ActivityRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [creatingStream, setCreatingStream] = useState(false);
  const [newStreamName, setNewStreamName] = useState("");
  const [newStreamUrl, setNewStreamUrl] = useState("");

  const isSuperAdmin = user?.role === "superadmin";

  useEffect(() => {
    if (!isSuperAdmin) return;

    async function loadData() {
      setLoading(true);
      const [usersSnap, streamsSnap, logsSnap] = await Promise.all([
        getDocs(collection(db, "users")),
        getDocs(collection(db, "streams")),
        getDocs(
          query(
            collection(db, "activityLogs"),
            orderBy("createdAt", "desc"),
            limit(50),
          ),
        ),
      ]);

      setUsers(
        usersSnap.docs.map((d) => {
          const raw = d.data() as any;
          return {
            uid: raw.uid,
            email: raw.email ?? null,
            role: raw.role ?? "user",
          };
        }),
      );

      setStreams(
        streamsSnap.docs.map((d) => {
          const raw = d.data() as any;
          return {
            id: d.id,
            name: raw.name,
            rtspUrl: raw.rtspUrl,
            assignedUserIds: raw.assignedUserIds ?? [],
          };
        }),
      );

      setLogs(
        logsSnap.docs.map((d) => {
          const raw = d.data() as any;
          return {
            id: d.id,
            userId: raw.userId,
            email: raw.email,
            streamId: raw.streamId,
            action: raw.action,
            createdAt: raw.createdAt,
          };
        }),
      );
      setLoading(false);
    }

    loadData();
  }, [db, isSuperAdmin]);

  const userById = useMemo(() => {
    const map = new Map<string, UserRow>();
    users.forEach((u) => map.set(u.uid, u));
    return map;
  }, [users]);

  const streamById = useMemo(() => {
    const map = new Map<string, StreamRow>();
    streams.forEach((s) => map.set(s.id, s));
    return map;
  }, [streams]);

  async function handleCreateStream(e: React.FormEvent) {
    e.preventDefault();
    if (!newStreamName || !newStreamUrl) return;
    const docRef = await addDoc(collection(db, "streams"), {
      name: newStreamName,
      rtspUrl: newStreamUrl,
      assignedUserIds: [],
    });
    setStreams((prev) => [
      ...prev,
      {
        id: docRef.id,
        name: newStreamName,
        rtspUrl: newStreamUrl,
        assignedUserIds: [],
      },
    ]);
    setNewStreamName("");
    setNewStreamUrl("");
    setCreatingStream(false);
  }

  async function toggleUserAssignment(streamId: string, userId: string) {
    const stream = streams.find((s) => s.id === streamId);
    if (!stream) return;
    const has = stream.assignedUserIds.includes(userId);
    const updatedIds = has
      ? stream.assignedUserIds.filter((id) => id !== userId)
      : [...stream.assignedUserIds, userId];

    await updateDoc(doc(db, "streams", streamId), {
      assignedUserIds: updatedIds,
    });

    setStreams((prev) =>
      prev.map((s) =>
        s.id === streamId ? { ...s, assignedUserIds: updatedIds } : s,
      ),
    );
  }

  if (!isSuperAdmin) {
    return (
      <div className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200">
        You do not have permission to access the admin area.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Admin · Streams & Users</h2>
          <p className="text-xs text-zinc-500">
            Manage RTSP links and assignments. The browser needs a gateway to play RTSP.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCreatingStream(true)}
          className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white shadow-sm hover:bg-blue-500"
        >
          New Stream
        </button>
      </div>

      {creatingStream && (
        <form
          onSubmit={handleCreateStream}
          className="space-y-3 rounded-xl border bg-white p-4 text-sm dark:border-zinc-800 dark:bg-zinc-950"
        >
          <div className="flex items-center justify-between gap-3">
            <p className="font-medium">Create Stream</p>
            <button
              type="button"
              onClick={() => setCreatingStream(false)}
              className="text-xs text-zinc-500 hover:text-zinc-300"
            >
              Cancel
            </button>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <div>
              <label className="block text-[11px] font-medium text-zinc-500">
                Name
              </label>
              <input
                value={newStreamName}
                onChange={(e) => setNewStreamName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs text-zinc-900 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
                placeholder="Front door camera"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-zinc-500">
                RTSP / Gateway URL
              </label>
              <input
                value={newStreamUrl}
                onChange={(e) => setNewStreamUrl(e.target.value)}
                className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs text-zinc-900 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
                placeholder="rtsp://homekit:homekit60@secureview.go.ro:554/cam/realmonitor?channel=4&subtype=0"
              />
            </div>
          </div>
          <p className="text-[11px] text-zinc-500">
            For browser playback, you typically need a gateway that converts RTSP to HLS/WebRTC.
          </p>
          <button
            type="submit"
            className="mt-1 rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-50 hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            Save Stream
          </button>
        </form>
      )}

      {loading && (
        <p className="text-sm text-zinc-500">Loading users, streams and logs…</p>
      )}

      {!loading && (
        <div className="grid gap-6 md:grid-cols-[minmax(0,2fr)_minmax(0,2fr)]">
          <section className="space-y-3 rounded-xl border bg-white p-4 text-sm dark:border-zinc-800 dark:bg-zinc-950">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
              Streams & Assignments
            </h3>
            <div className="overflow-x-auto">
              <table className="min-w-full border-separate border-spacing-y-1 text-xs">
                <thead>
                  <tr className="text-left text-[11px] uppercase tracking-wide text-zinc-500">
                    <th className="px-2 py-1">Name</th>
                    <th className="px-2 py-1">URL</th>
                    <th className="px-2 py-1">Assigned Users</th>
                  </tr>
                </thead>
                <tbody>
                  {streams.map((stream) => (
                    <tr
                      key={stream.id}
                      className="rounded-lg bg-zinc-50 text-zinc-800 shadow-sm dark:bg-zinc-900 dark:text-zinc-50"
                    >
                      <td className="px-2 py-1 align-top">{stream.name}</td>
                      <td className="max-w-xs px-2 py-1 align-top">
                        <span className="block truncate font-mono text-[10px] text-zinc-500">
                          {stream.rtspUrl}
                        </span>
                      </td>
                      <td className="px-2 py-1 align-top">
                        <div className="flex flex-wrap gap-1">
                          {users.map((u) => {
                            const active = stream.assignedUserIds.includes(
                              u.uid,
                            );
                            return (
                              <button
                                key={u.uid}
                                type="button"
                                onClick={() =>
                                  toggleUserAssignment(stream.id, u.uid)
                                }
                                className={`rounded-full px-2 py-0.5 text-[10px] ${
                                  active
                                    ? "bg-blue-600 text-white"
                                    : "bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                                }`}
                              >
                                {u.email ?? u.uid.slice(0, 6)}
                              </button>
                            );
                          })}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {streams.length === 0 && (
                    <tr>
                      <td
                        colSpan={3}
                        className="px-2 py-3 text-center text-xs text-zinc-500"
                      >
                        No streams created yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <section className="space-y-3 rounded-xl border bg-white p-4 text-sm dark:border-zinc-800 dark:bg-zinc-950">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
              Recent Activity
            </h3>
            <div className="max-h-[380px] space-y-1 overflow-y-auto text-xs">
              {logs.map((log) => {
                const u = userById.get(log.userId);
                const s = log.streamId ? streamById.get(log.streamId) : null;
                const ts =
                  log.createdAt && "seconds" in log.createdAt
                    ? new Date(log.createdAt.seconds * 1000)
                    : null;
                return (
                  <div
                    key={log.id}
                    className="flex items-start justify-between rounded-lg bg-zinc-50 px-2 py-1.5 text-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
                  >
                    <div>
                      <p>
                        <span className="font-medium">
                          {u?.email ?? log.email ?? log.userId}
                        </span>{" "}
                        <span className="text-zinc-500">
                          {log.action === "view_stream"
                            ? "viewed stream"
                            : log.action}
                        </span>{" "}
                        {s && (
                          <span className="font-medium text-zinc-800 dark:text-zinc-100">
                            {s.name}
                          </span>
                        )}
                      </p>
                      {log.streamId && (
                        <p className="text-[10px] text-zinc-500">
                          Stream ID: {log.streamId}
                        </p>
                      )}
                    </div>
                    <div className="ml-2 text-right text-[10px] text-zinc-500">
                      {ts ? ts.toLocaleTimeString() : "–"}
                    </div>
                  </div>
                );
              })}
              {logs.length === 0 && (
                <p className="text-xs text-zinc-500">
                  No activity yet. When users view streams, activity will appear here.
                </p>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}


