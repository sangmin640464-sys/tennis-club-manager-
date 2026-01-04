import { createContext, useContext, useState, useCallback } from "react";
import type { Member, InsertMember } from "@shared/schema";

type PendingChange = {
  type: "create" | "update" | "delete";
  resource: "members" | "payments" | "teamMatch" | "monthlyMeeting";
  id?: string;
  data?: any;
};

type AdminModeContextType = {
  isAdminMode: boolean;
  enterAdminMode: () => void;
  exitAdminMode: () => void;
  pendingChanges: PendingChange[];
  addPendingChange: (change: PendingChange) => void;
  removePendingChange: (resource: string, id?: string) => void;
  clearPendingChanges: () => void;
  hasUnsavedChanges: boolean;
  memberEdits: Map<string, Partial<Member>>;
  updateMemberEdit: (id: string, field: string, value: any) => void;
  clearMemberEdits: () => void;
};

const AdminModeContext = createContext<AdminModeContextType | null>(null);

export function AdminModeProvider({ children }: { children: React.ReactNode }) {
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [pendingChanges, setPendingChanges] = useState<PendingChange[]>([]);
  const [memberEdits, setMemberEdits] = useState<Map<string, Partial<Member>>>(new Map());

  const enterAdminMode = useCallback(() => {
    setIsAdminMode(true);
  }, []);

  const exitAdminMode = useCallback(() => {
    setIsAdminMode(false);
    setPendingChanges([]);
    setMemberEdits(new Map());
  }, []);

  const addPendingChange = useCallback((change: PendingChange) => {
    setPendingChanges((prev) => {
      const existing = prev.findIndex(
        (c) => c.resource === change.resource && c.id === change.id
      );
      if (existing >= 0) {
        const updated = [...prev];
        updated[existing] = change;
        return updated;
      }
      return [...prev, change];
    });
  }, []);

  const removePendingChange = useCallback((resource: string, id?: string) => {
    setPendingChanges((prev) =>
      prev.filter((c) => !(c.resource === resource && c.id === id))
    );
  }, []);

  const clearPendingChanges = useCallback(() => {
    setPendingChanges([]);
    setMemberEdits(new Map());
  }, []);

  const updateMemberEdit = useCallback((id: string, field: string, value: any) => {
    setMemberEdits((prev) => {
      const newMap = new Map(prev);
      const existing = newMap.get(id) || {};
      newMap.set(id, { ...existing, [field]: value });
      return newMap;
    });
  }, []);

  const clearMemberEdits = useCallback(() => {
    setMemberEdits(new Map());
  }, []);

  const hasUnsavedChanges = pendingChanges.length > 0 || memberEdits.size > 0;

  return (
    <AdminModeContext.Provider
      value={{
        isAdminMode,
        enterAdminMode,
        exitAdminMode,
        pendingChanges,
        addPendingChange,
        removePendingChange,
        clearPendingChanges,
        hasUnsavedChanges,
        memberEdits,
        updateMemberEdit,
        clearMemberEdits,
      }}
    >
      {children}
    </AdminModeContext.Provider>
  );
}

export function useAdminMode() {
  const context = useContext(AdminModeContext);
  if (!context) {
    throw new Error("useAdminMode must be used within AdminModeProvider");
  }
  return context;
}
