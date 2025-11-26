"use client";

import { useEffect, useState } from "react";
import {
  collection,
  getDocs,
  query,
  where,
  addDoc,
  serverTimestamp,
} from "firebase/firestore";
import { useAuth, type AppUser } from "@/context/AuthContext";
import { getFirestoreDb } from "@/lib/firebase";
import { RtspPlayer } from "@/components/RtspPlayer";

interface CameraStream {
  id: string;
  name: string;
  rtspUrl: string;
}

export default function DashboardPage() {
  const { user } = useAuth();
  const db = getFirestoreDb();
  const [streams, setStreams] = useState<CameraStream[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    async function loadStreams(currentUser: AppUser) {
      setLoading(true);
      const q = query(
        collection(db, "streams"),
        where("assignedUserIds", "array-contains", currentUser.uid),
      );
      const snap = await getDocs(q);
      const data: CameraStream[] = snap.docs.map((d) => {
        const raw = d.data() as any;
        return {
          id: d.id,
          name: raw.name,
          rtspUrl: raw.rtspUrl,
        };
      });
      setStreams(data);
      setLoading(false);
    }

    loadStreams(user);
  }, [db, user]);

  async function logActivity(streamId: string, action: string) {
    if (!user) return;
    await addDoc(collection(db, "activityLogs"), {
      userId: user.uid,
      email: user.email,
      streamId,
      action,
      createdAt: serverTimestamp(),
    });
  }

  if (!user) return null;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">My Cameras</h2>
          <p className="text-xs text-zinc-500">
            View the streams assigned to your account.
          </p>
        </div>
      </div>

      {loading && (
        <p className="text-sm text-zinc-500">Loading cameras…</p>
      )}

      {!loading && streams.length === 0 && (
        <div className="rounded-xl border border-dashed border-zinc-300 bg-white/40 p-6 text-sm text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900/40">
          No streams assigned yet. Contact your administrator.
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {streams.map((stream) => (
          <div
            key={stream.id}
            onClick={() => logActivity(stream.id, "view_stream")}
          >
            <RtspPlayer name={stream.name} rtspUrl={stream.rtspUrl} />
          </div>
        ))}
      </div>
    </div>
  );
}


