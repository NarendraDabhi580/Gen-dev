import { useCallback, useEffect, useRef, useState } from "react";

/* ================= CONFIG ================= */

const TAB_ID_KEY = "APP_TAB_ID";
const TABS_KEY = "APP_ACTIVE_TABS";
const LEADER_KEY = "APP_LEADER_TAB";
const MESSAGE_KEY = "APP_TAB_MESSAGE";

const CHANNEL_NAME = "APP_TAB_CHANNEL";
const HEARTBEAT_INTERVAL = 5000; // ms
const TAB_TTL = 15000; // ms

const CAN_USE_BC =
  typeof window !== "undefined" && "BroadcastChannel" in window;

/* ================= TYPES ================= */

type TabId = string;

interface ActiveTabs {
  [tabId: string]: number; // last heartbeat timestamp
}

interface LeaderInfo {
  leader: TabId | null;
  time: number;
}

interface TabMessage<T = any> {
  from: TabId;
  to: TabId | null; // null = broadcast
  payload: T;
  time: number;
}

/* ================= HELPERS ================= */

const now = (): number => Date.now();

const readJson = <T>(key: string, fallback: T): T => {
  try {
    const value = localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
};

const writeJson = (key: string, value: unknown): void => {
  localStorage.setItem(key, JSON.stringify(value));
};

/* ================= HOOK ================= */

function uuidv4() {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export const useTabLeader = <TMessage = any>() => {
  const [myTabId] = useState<TabId>(() => uuidv4());
  const [leaderTabId, setLeaderTabId] = useState<TabId | null>(null);
  const [isLeader, setIsLeader] = useState<boolean>(false);
  const [otherTabsList, setOtherTabsList] = useState<TabId[]>([]);

  const messageHandlerRef = useRef<
    ((message: TabMessage<TMessage>) => void) | null
  >(null);

  const channelRef = useRef<BroadcastChannel | null>(null);

  /* ---------- Register TAB & Heartbeat ---------- */

  useEffect(() => {
    // Always override tabId (duplicate tab safe)
    sessionStorage.setItem(TAB_ID_KEY, myTabId);

    const heartbeat = () => {
      const tabs = readJson<ActiveTabs>(TABS_KEY, {});
      tabs[myTabId] = now();
      writeJson(TABS_KEY, tabs);
    };

    heartbeat();
    const intervalId = setInterval(heartbeat, HEARTBEAT_INTERVAL);

    return () => clearInterval(intervalId);
  }, [myTabId]);

  /* ---------- Cleanup Dead Tabs ---------- */

  const cleanupDeadTabs = useCallback((): ActiveTabs => {
    const tabs = readJson<ActiveTabs>(TABS_KEY, {});
    const currentTime = now();
    let changed = false;

    Object.keys(tabs).forEach((tabId) => {
      if (currentTime - tabs[tabId] > TAB_TTL) {
        delete tabs[tabId];
        changed = true;
      }
    });

    if (changed) writeJson(TABS_KEY, tabs);
    return tabs;
  }, []);

  /* ---------- Leader Election ---------- */

  const electLeader = useCallback(() => {
    const tabs = cleanupDeadTabs();
    const sortedTabIds = Object.keys(tabs).sort(); // deterministic

    const leader = sortedTabIds.length > 0 ? sortedTabIds[0] : myTabId;

    setLeaderTabId(leader);
    setIsLeader(leader === myTabId);
    setOtherTabsList(sortedTabIds.filter((id) => id !== myTabId));

    // 🔑 Write leader ONLY if it changed
    const currentLeaderInfo = readJson<LeaderInfo>(LEADER_KEY, {
      leader: null,
      time: 0,
    });

    if (currentLeaderInfo.leader !== leader) {
      writeJson(LEADER_KEY, {
        leader,
        time: now(),
      } as LeaderInfo);
    }
  }, [cleanupDeadTabs, myTabId]);
  /* ---------- BroadcastChannel Messaging ---------- */

  useEffect(() => {
    if (!CAN_USE_BC) return;

    const channel = new BroadcastChannel(CHANNEL_NAME);
    channelRef.current = channel;

    channel.onmessage = (event) => {
      const msg = event.data as TabMessage<TMessage>;

      if (msg.from === myTabId) return;
      if (msg.to && msg.to !== myTabId) return;

      messageHandlerRef.current?.(msg);
    };

    return () => channel.close();
  }, [myTabId]);
  /* ---------- Storage Event Listener ---------- */

  useEffect(() => {
    electLeader();
    if (CAN_USE_BC) return;
    const onStorageChange = (event: StorageEvent) => {
      if (event.key === TABS_KEY || event.key === LEADER_KEY) {
        electLeader();
      }

      if (event.key === MESSAGE_KEY && event.newValue) {
        const message = JSON.parse(event.newValue) as TabMessage<TMessage>;

        // Ignore self messages
        if (message.from === myTabId) return;

        // Targeted message but not for me
        if (message.to && message.to !== myTabId) return;

        messageHandlerRef.current?.(message);
      }
    };

    window.addEventListener("storage", onStorageChange);
    return () => window.removeEventListener("storage", onStorageChange);
  }, [electLeader, myTabId]);

  /* ---------- Messaging API ---------- */

  const publish = useCallback((message: TabMessage<TMessage>) => {
    if (CAN_USE_BC) {
      channelRef.current?.postMessage(message);
    } else {
      writeJson(MESSAGE_KEY, message);
    }
  }, []);

  const sendToTab = useCallback(
    (tabId: TabId, payload: TMessage): void => {
      publish({
        from: myTabId,
        to: tabId,
        payload,
        time: now(),
      });
    },
    [myTabId, publish]
  );

  const broadcast = useCallback(
    (payload: TMessage): void => {
      publish({
        from: myTabId,
        to: null,
        payload,
        time: now(),
      });
    },
    [myTabId, publish]
  );

  const onMessage = useCallback(
    (handler: (message: TabMessage<TMessage>) => void): void => {
      messageHandlerRef.current = handler;
    },
    []
  );

  /* ---------- Best-effort unload cleanup ---------- */

  useEffect(() => {
    const handler = () => {
      const tabs = readJson<ActiveTabs>(TABS_KEY, {});
      delete tabs[myTabId];
      writeJson(TABS_KEY, tabs);
    };

    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [myTabId]);

  /* ---------- Public API ---------- */

  return {
    myTabId,
    leaderTabId,
    isLeader,
    otherTabsList,
    sendToTab,
    broadcast,
    onMessage,
  };
};
