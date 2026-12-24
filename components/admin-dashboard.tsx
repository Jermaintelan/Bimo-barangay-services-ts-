"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import type { Html5Qrcode as Html5QrcodeInstance } from "html5-qrcode";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  BadgeCheck,
  Camera,
  Check,
  CircleAlert,
  FileImage,
  FileText,
  KeyRound,
  Megaphone,
  Plus,
  Search,
  Settings,
  Shield,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { SettingsPopover } from "@/components/settings-popover";
import { useUiSettings } from "@/components/ui-settings-provider";

type AdminRole = "admin" | "staff";
type TabId = "requests" | "pickup" | "documents" | "announcements" | "residents" | "staff";
type RequestStatus = "pending" | "processing" | "ready_for_pickup" | "picked_up" | "completed" | "rejected" | "cancelled";
type StaffRequest = {
  id: string;
  reference_no: string;
  resident_name: string;
  resident_email: string;
  resident_phone: string;
  address: string;
  doc_name: string;
  purpose: string;
  copies: number;
  notes: string | null;
  attachment_path: string | null;
  attachment_url: string | null;
  fee_amount: number;
  payment_status: string;
  status: RequestStatus;
  pickup_date: string | null;
  admin_remarks: string | null;
  created_at: string;
};
type RequestStats = { total_requests: number; pending_requests: number; completed_requests: number; total_users: number };
type DocumentType = {
  id: number;
  code: string;
  name: string;
  icon: string;
  fee_amount: number;
  processing_time: string;
  validity: string;
  requirements: string[];
  description: string;
  status: "active" | "inactive";
};
type Announcement = {
  id: number;
  title: string;
  content: string;
  category: string;
  status: string;
  created_by_name: string;
  created_at: string;
  updated_at: string;
};
type Resident = {
  id: string;
  full_name: string;
  first_name: string;
  middle_name: string | null;
  last_name: string;
  suffix: string | null;
  email: string;
  mobile_phone: string | null;
  street_address: string | null;
  barangay: string | null;
  address: string;
  employment_status: "unemployed" | "student" | "employed";
  occupation: string | null;
  status: "active" | "disabled" | "pending_approval";
  valid_id_front_url: string | null;
  valid_id_back_url: string | null;
  profile_pic_url: string | null;
  created_at: string;
};
type StaffAccount = {
  id: string;
  email: string | null;
  full_name: string;
  role: AdminRole;
  status: "active" | "disabled";
  last_login: string | null;
};
type BannerMessage = { text: string; tone: "success" | "error" };

const tabItems: { id: TabId; label: string; icon: typeof FileText }[] = [
  { id: "requests", label: "Document Requests", icon: FileText },
  { id: "pickup", label: "Scan Pickup QR", icon: Camera },
  { id: "documents", label: "Document Pricing & Settings", icon: Settings },
  { id: "announcements", label: "Announcements", icon: Megaphone },
  { id: "residents", label: "Resident Accounts", icon: Users },
  { id: "staff", label: "Admin & Staff Accounts", icon: Shield },
];

const statusLabels: Record<string, string> = {
  pending: "Pending",
  processing: "Processing",
  ready_for_pickup: "Ready for Pickup",
  picked_up: "Picked Up",
  completed: "Completed",
  rejected: "Declined",
  cancelled: "Cancelled",
  active: "Active",
  disabled: "Disabled",
  pending_approval: "Pending Approval",
};

async function adminFetch<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: {
      ...(init?.body ? { "content-type": "application/json" } : {}),
      ...init?.headers,
    },
  });
  const result = await response.json().catch(() => null);
  if (!response.ok) throw new Error(result?.message || "The staff portal request failed.");
  return result as T;
}

function prettyDate(value: string | null | undefined, includeTime = false, locale: "en" | "fil" = "en") {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(locale === "fil" ? "fil-PH" : "en-PH", includeTime
    ? { dateStyle: "medium", timeStyle: "short" }
    : { dateStyle: "medium" }).format(date);
}

function StatusBadge({ value }: { value: string }) {
  const { t } = useUiSettings();
  const style = value === "active" || value === "ready_for_pickup" || value === "picked_up" || value === "completed"
    ? "bg-emerald-100 text-emerald-900"
    : value === "processing"
      ? "bg-blue-100 text-blue-900"
      : value === "disabled" || value === "rejected" || value === "cancelled"
        ? "bg-rose-100 text-rose-900"
        : "bg-amber-100 text-amber-900";
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${style}`}>{t(statusLabels[value] || value.replaceAll("_", " "))}</span>;
}

function Modal({ title, onClose, children, wide = false }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  const { t } = useUiSettings();
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-3 sm:items-center sm:p-5" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section aria-modal="true" className={`relative my-auto max-h-[calc(100dvh-24px)] w-full overflow-y-auto rounded-lg bg-white p-5 shadow-2xl sm:p-7 ${wide ? "max-w-3xl" : "max-w-[650px]"}`} role="dialog">
        <button aria-label={t("Close dialog")} className="absolute right-4 top-4 rounded-md p-1.5 text-slate-400 hover:bg-muted hover:text-foreground" onClick={onClose} type="button"><X size={20} /></button>
        <h2 className="mb-5 pr-8 text-lg font-bold text-[#1a2530]">{t(title)}</h2>
        {children}
      </section>
    </div>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  const { t } = useUiSettings();
  const required = label.endsWith(" *");
  const visibleLabel = required ? label.slice(0, -2) : label;
  return <label className="block space-y-1.5 text-sm font-semibold text-slate-700"><span>{t(visibleLabel)}{required ? " *" : ""}</span>{children}</label>;
}

const inputClass = "min-h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-normal text-slate-900 outline-none transition focus:border-[#555] focus:ring-2 focus:ring-slate-200";
const tableClass = "w-full min-w-[760px] border-collapse text-left text-sm";
const thClass = "whitespace-nowrap bg-slate-50 px-3.5 py-3 text-[11px] font-bold uppercase tracking-wide text-slate-600";
const tdClass = "border-t border-slate-200 px-3.5 py-3 align-top text-slate-700";
const actionClass = "mb-1 mr-1 inline-flex min-h-8 items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:bg-muted hover:text-foreground disabled:opacity-50";

export function AdminDashboard({ fullName, role, email }: { fullName: string; role: AdminRole; email: string }) {
  const router = useRouter();
  const { t, locale } = useUiSettings();
  const [activeTab, setActiveTab] = useState<TabId>("requests");
  const [message, setMessage] = useState<BannerMessage | null>(null);
  const [busy, setBusy] = useState(false);
  const [stats, setStats] = useState<RequestStats>({ total_requests: 0, pending_requests: 0, completed_requests: 0, total_users: 0 });
  const [requests, setRequests] = useState<StaffRequest[]>([]);
  const [requestFilter, setRequestFilter] = useState("all");
  const [requestSearch, setRequestSearch] = useState("");
  const [requestDraft, setRequestDraft] = useState<StaffRequest | null>(null);
  const [requestStatus, setRequestStatus] = useState("pending");
  const [pickupDate, setPickupDate] = useState("");
  const [remarks, setRemarks] = useState("");
  const [declineReason, setDeclineReason] = useState("");
  const [pickupValue, setPickupValue] = useState("");
  const [pickupMessage, setPickupMessage] = useState<BannerMessage | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraOrientation, setCameraOrientation] = useState<"normal" | "mirrored">("normal");
  const [documents, setDocuments] = useState<DocumentType[]>([]);
  const [documentDraft, setDocumentDraft] = useState<DocumentType | null>(null);
  const [requirementsText, setRequirementsText] = useState("");
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [announcementDraft, setAnnouncementDraft] = useState<Announcement | null>(null);
  const [residents, setResidents] = useState<Resident[]>([]);
  const [residentSearch, setResidentSearch] = useState("");
  const [residentDraft, setResidentDraft] = useState<Resident | null>(null);
  const [residentPassword, setResidentPassword] = useState("");
  const [staff, setStaff] = useState<StaffAccount[]>([]);
  const [staffDialog, setStaffDialog] = useState(false);
  const [staffDraft, setStaffDraft] = useState({ fullName: "", email: "", password: "", role: "staff" as AdminRole });
  const [passwordTarget, setPasswordTarget] = useState<StaffAccount | null>(null);
  const [staffPassword, setStaffPassword] = useState("");
  const [emailDialog, setEmailDialog] = useState(false);
  const [newMasterEmail, setNewMasterEmail] = useState(email);
  const scannerRef = useRef<Html5QrcodeInstance | null>(null);
  const scanBusyRef = useRef(false);

  const showError = useCallback((error: unknown) => {
    setMessage({ text: error instanceof Error ? error.message : "The request could not be completed.", tone: "error" });
  }, []);

  const loadRequests = useCallback(async () => {
    try {
      const params = new URLSearchParams({ status: requestFilter, search: requestSearch });
      const result = await adminFetch<{ requests: StaffRequest[]; stats: RequestStats }>(`/api/admin/requests?${params}`);
      setRequests(result.requests);
      setStats(result.stats);
    } catch (error) {
      showError(error);
    }
  }, [requestFilter, requestSearch, showError]);

  const loadDocuments = useCallback(async () => {
    try {
      const result = await adminFetch<{ documentTypes: DocumentType[] }>("/api/admin/documents");
      setDocuments(result.documentTypes);
    } catch (error) {
      showError(error);
    }
  }, [showError]);

  const loadAnnouncements = useCallback(async () => {
    try {
      const result = await adminFetch<{ announcements: Announcement[] }>("/api/admin/announcements");
      setAnnouncements(result.announcements);
    } catch (error) {
      showError(error);
    }
  }, [showError]);

  const loadResidents = useCallback(async () => {
    try {
      const params = new URLSearchParams({ search: residentSearch });
      const result = await adminFetch<{ residents: Resident[] }>(`/api/admin/residents?${params}`);
      setResidents(result.residents);
    } catch (error) {
      showError(error);
    }
  }, [residentSearch, showError]);

  const loadStaff = useCallback(async () => {
    try {
      const result = await adminFetch<{ staff: StaffAccount[] }>("/api/admin/staff");
      setStaff(result.staff);
    } catch (error) {
      showError(error);
    }
  }, [showError]);

  useEffect(() => {
    const timer = window.setTimeout(() => { void loadRequests(); }, 180);
    return () => window.clearTimeout(timer);
  }, [loadRequests]);

  useEffect(() => () => {
    const scanner = scannerRef.current;
    if (scanner?.isScanning) void scanner.stop().catch(() => undefined);
  }, []);

  async function logout() {
    setBusy(true);
    try {
      await adminFetch("/api/admin/auth/logout", { method: "POST" });
      router.replace("/admin/login");
    } catch (error) {
      showError(error);
      setBusy(false);
      throw error;
    }
  }

  function changeTab(tab: TabId) {
    if (tab === "staff" && role !== "admin") return;
    if (tab !== "pickup" && scannerRef.current?.isScanning) void stopScanner();
    setActiveTab(tab);
    setMessage(null);
    if (tab === "documents") void loadDocuments();
    if (tab === "announcements") void loadAnnouncements();
    if (tab === "residents") void loadResidents();
    if (tab === "staff" && role === "admin") void loadStaff();
  }

  function openRequest(request: StaffRequest) {
    setRequestDraft(request);
    setRequestStatus(["pending", "processing", "ready_for_pickup", "rejected"].includes(request.status) ? request.status : "pending");
    setPickupDate(request.pickup_date || "");
    setRemarks(request.admin_remarks || "");
    setDeclineReason("");
  }

  async function saveRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!requestDraft) return;
    setBusy(true);
    try {
      const result = await adminFetch<{ message: string }>("/api/admin/requests", {
        method: "PATCH",
        body: JSON.stringify({
          id: requestDraft.id,
          status: requestStatus,
          pickupDate,
          adminRemarks: remarks,
          declineReason,
        }),
      });
      setRequestDraft(null);
      setMessage({ text: result.message, tone: "success" });
      await loadRequests();
    } catch (error) {
      showError(error);
    } finally {
      setBusy(false);
    }
  }

  async function validatePickup(value: string) {
    if (scanBusyRef.current) return;
    if (!value.trim()) {
      setPickupMessage({ text: "Enter a Tracking ID or scan a pickup QR code.", tone: "error" });
      return;
    }
    scanBusyRef.current = true;
    try {
      const result = await adminFetch<{ message: string }>("/api/admin/pickup", {
        method: "POST",
        body: JSON.stringify({ value: value.trim() }),
      });
      setPickupMessage({ text: result.message, tone: "success" });
      setPickupValue("");
      await loadRequests();
      if (scannerRef.current?.isScanning) await stopScanner();
    } catch (error) {
      setPickupMessage({ text: error instanceof Error ? error.message : "Pickup validation failed.", tone: "error" });
    } finally {
      scanBusyRef.current = false;
    }
  }

  async function startScanner() {
    try {
      const { Html5Qrcode } = await import("html5-qrcode");
      const scanner = new Html5Qrcode("admin-pickup-reader");
      scannerRef.current = scanner;
      setCameraActive(true);
      await scanner.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        (decodedText) => { void validatePickup(decodedText); },
        () => undefined,
      );
    } catch (error) {
      setCameraActive(false);
      setPickupMessage({
        text: error instanceof Error && error.message
          ? "Camera access is unavailable. Use the Tracking ID field or scan a QR image."
          : "Camera access is unavailable. Use the Tracking ID field or scan a QR image.",
        tone: "error",
      });
    }
  }

  async function stopScanner() {
    const scanner = scannerRef.current;
    if (!scanner) {
      setCameraActive(false);
      return;
    }
    try {
      if (scanner.isScanning) await scanner.stop();
      scanner.clear();
    } catch (error) {
      console.error("Could not stop the pickup QR camera.", error);
    } finally {
      scannerRef.current = null;
      setCameraActive(false);
    }
  }

  async function scanQrImage(file: File | undefined) {
    if (!file) return;
    try {
      const { Html5Qrcode } = await import("html5-qrcode");
      const scanner = new Html5Qrcode("admin-pickup-reader");
      const result = await scanner.scanFile(file, true);
      await validatePickup(result);
      scanner.clear();
    } catch {
      setPickupMessage({ text: "No readable pickup QR code was found in that image.", tone: "error" });
    }
  }

  function openDocument(document: DocumentType) {
    setDocumentDraft({ ...document });
    setRequirementsText(document.requirements.join("\n"));
  }

  async function saveDocument(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!documentDraft) return;
    setBusy(true);
    try {
      const result = await adminFetch<{ message: string }>("/api/admin/documents", {
        method: "PATCH",
        body: JSON.stringify({
          id: documentDraft.id,
          feeAmount: Number(documentDraft.fee_amount),
          processingTime: documentDraft.processing_time,
          validity: documentDraft.validity,
          description: documentDraft.description,
          requirements: requirementsText.split(/[\n;]/).map((item) => item.trim()).filter(Boolean),
          status: documentDraft.status,
        }),
      });
      setDocumentDraft(null);
      setMessage({ text: result.message, tone: "success" });
      await loadDocuments();
    } catch (error) {
      showError(error);
    } finally {
      setBusy(false);
    }
  }

  function openAnnouncement(announcement?: Announcement) {
    setAnnouncementDraft(announcement || {
      id: 0,
      title: "",
      content: "",
      category: "general",
      status: "published",
      created_by_name: fullName,
      created_at: "",
      updated_at: "",
    });
  }

  async function saveAnnouncement(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!announcementDraft) return;
    setBusy(true);
    try {
      const editing = announcementDraft.id > 0;
      const result = await adminFetch<{ message: string }>("/api/admin/announcements", {
        method: editing ? "PATCH" : "POST",
        body: JSON.stringify({
          ...(editing ? { id: announcementDraft.id } : {}),
          title: announcementDraft.title,
          content: announcementDraft.content,
          category: announcementDraft.category,
        }),
      });
      setAnnouncementDraft(null);
      setMessage({ text: result.message, tone: "success" });
      await loadAnnouncements();
    } catch (error) {
      showError(error);
    } finally {
      setBusy(false);
    }
  }

  async function deleteAnnouncement(announcement: Announcement) {
    if (!window.confirm(`Delete "${announcement.title}"? It will be removed from the resident announcements feed.`)) return;
    try {
      const result = await adminFetch<{ message: string }>("/api/admin/announcements", {
        method: "DELETE",
        body: JSON.stringify({ id: announcement.id }),
      });
      setMessage({ text: result.message, tone: "success" });
      await loadAnnouncements();
    } catch (error) {
      showError(error);
    }
  }

  async function changeResidentStatus(resident: Resident, status: Resident["status"]) {
    if (!window.confirm(`Set ${resident.full_name}'s account status to ${statusLabels[status]}?`)) return;
    try {
      const result = await adminFetch<{ message: string }>("/api/admin/residents", {
        method: "PATCH",
        body: JSON.stringify({ action: "status", id: resident.id, status }),
      });
      setMessage({ text: result.message, tone: "success" });
      await loadResidents();
    } catch (error) {
      showError(error);
    }
  }

  async function saveResident(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!residentDraft) return;
    setBusy(true);
    try {
      const result = await adminFetch<{ message: string }>("/api/admin/residents", {
        method: "PATCH",
        body: JSON.stringify({
          action: "edit",
          id: residentDraft.id,
          firstName: residentDraft.first_name,
          middleName: residentDraft.middle_name || "",
          lastName: residentDraft.last_name,
          suffix: residentDraft.suffix || "",
          email: residentDraft.email,
          mobilePhone: residentDraft.mobile_phone || "",
          streetAddress: residentDraft.street_address || "",
          employmentStatus: residentDraft.employment_status,
          occupation: residentDraft.occupation || "",
          newPassword: residentPassword,
        }),
      });
      setResidentDraft(null);
      setResidentPassword("");
      setMessage({ text: result.message, tone: "success" });
      await loadResidents();
    } catch (error) {
      showError(error);
    } finally {
      setBusy(false);
    }
  }

  function searchResidents(value: string) {
    setResidentSearch(value);
    const params = new URLSearchParams({ search: value });
    void adminFetch<{ residents: Resident[] }>(`/api/admin/residents?${params}`)
      .then((result) => setResidents(result.residents))
      .catch(showError);
  }

  async function deleteResident(resident: Resident) {
    if (!window.confirm(`PERMANENT DELETE WARNING\n\nDelete the resident account for "${resident.full_name}"? Their profile and request history will also be removed.`)) return;
    try {
      const result = await adminFetch<{ message: string }>("/api/admin/residents", {
        method: "PATCH",
        body: JSON.stringify({ action: "delete", id: resident.id }),
      });
      setMessage({ text: result.message, tone: "success" });
      await loadResidents();
      await loadRequests();
    } catch (error) {
      showError(error);
    }
  }

  async function createStaff(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    try {
      const result = await adminFetch<{ message: string }>("/api/admin/staff", {
        method: "POST",
        body: JSON.stringify(staffDraft),
      });
      setStaffDraft({ fullName: "", email: "", password: "", role: "staff" });
      setStaffDialog(false);
      setMessage({ text: result.message, tone: "success" });
      await loadStaff();
    } catch (error) {
      showError(error);
    } finally {
      setBusy(false);
    }
  }

  async function changeStaffStatus(account: StaffAccount, status: StaffAccount["status"]) {
    if (!window.confirm(`Set ${account.full_name}'s account status to ${statusLabels[status]}?`)) return;
    try {
      const result = await adminFetch<{ message: string }>("/api/admin/staff", {
        method: "PATCH",
        body: JSON.stringify({ action: "status", id: account.id, status }),
      });
      setMessage({ text: result.message, tone: "success" });
      await loadStaff();
    } catch (error) {
      showError(error);
    }
  }

  async function saveStaffPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!passwordTarget) return;
    setBusy(true);
    try {
      const result = await adminFetch<{ message: string }>("/api/admin/staff", {
        method: "PATCH",
        body: JSON.stringify({ action: "password", id: passwordTarget.id, password: staffPassword }),
      });
      setPasswordTarget(null);
      setStaffPassword("");
      setMessage({ text: result.message, tone: "success" });
    } catch (error) {
      showError(error);
    } finally {
      setBusy(false);
    }
  }

  async function deleteStaff(account: StaffAccount) {
    if (!window.confirm(`Delete the staff account for "${account.full_name}"?`)) return;
    try {
      const result = await adminFetch<{ message: string }>("/api/admin/staff", {
        method: "PATCH",
        body: JSON.stringify({ action: "delete", id: account.id }),
      });
      setMessage({ text: result.message, tone: "success" });
      await loadStaff();
    } catch (error) {
      showError(error);
    }
  }

  async function saveMasterEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    try {
      const result = await adminFetch<{ message: string }>("/api/admin/account/email", {
        method: "PATCH",
        body: JSON.stringify({ email: newMasterEmail }),
      });
      setEmailDialog(false);
      setMessage({ text: result.message, tone: "success" });
    } catch (error) {
      showError(error);
    } finally {
      setBusy(false);
    }
  }

  const currentTabs = tabItems.filter((item) => item.id !== "staff" || role === "admin");

  return (
    <div className="min-h-screen bg-[#f4f6f9] text-[#2d3748]" style={{ fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif" }}>
      <header className="flex flex-wrap items-center justify-between gap-3 bg-[#1a2530] px-4 py-4 text-white shadow-md sm:px-7">
        <div className="flex items-center gap-3 text-lg font-bold sm:text-xl">
          <span className="grid size-10 place-items-center rounded-lg bg-white/10"><Shield size={22} /></span>
          <span>{t("Smart Barangay")} <span className="hidden font-normal text-slate-300 sm:inline">- {t("Staff Administration")}</span></span>
        </div>
        <div className="flex w-full items-center justify-between gap-3 text-sm sm:w-auto">
          <span className="text-slate-200">{t("Logged in as")}: <strong className="text-white">{fullName}</strong> <span className="text-slate-300">({t(role === "admin" ? "Admin" : "Staff")})</span></span>
          <SettingsPopover logoutEndpoint="/api/admin/auth/logout" logoutRedirect="/admin/login" onLogout={logout} />
        </div>
      </header>

      <main className="mx-auto my-5 w-full max-w-[1280px] px-3 sm:my-8 sm:px-5">
        <section className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
          <StatCard label={t("Total Requests")} value={stats.total_requests} />
          <StatCard label={t("Pending Verification")} value={stats.pending_requests} />
          <StatCard label={t("Ready / Picked Up")} value={stats.completed_requests} color="green" />
          <StatCard label={t("Registered Residents")} value={stats.total_users} color="blue" />
        </section>

        <nav aria-label={t("Staff administration sections")} className="mb-5 flex gap-1 overflow-x-auto border-b-2 border-slate-200">
          {currentTabs.map(({ id, label, icon: Icon }) => (
            <button
              aria-current={activeTab === id ? "page" : undefined}
              className={`flex shrink-0 items-center gap-2 border-b-[3px] px-3 py-3 text-xs font-bold transition sm:px-4 sm:text-sm ${activeTab === id ? "border-[#555] text-[#555]" : "border-transparent text-slate-500 hover:text-foreground"}`}
              key={id}
              onClick={() => changeTab(id)}
              type="button"
            >
              <Icon size={16} /> {t(label)}
            </button>
          ))}
        </nav>

        {message && (
          <div className={`mb-4 flex items-start justify-between gap-4 rounded-md border px-4 py-3 text-sm ${message.tone === "success" ? "border-emerald-200 bg-emerald-50 text-emerald-900" : "border-rose-200 bg-rose-50 text-rose-900"}`} role="status">
            <span className="flex items-start gap-2">{message.tone === "success" ? <Check className="mt-0.5 shrink-0" size={16} /> : <CircleAlert className="mt-0.5 shrink-0" size={16} />}{t(message.text)}</span>
            <button aria-label={t("Dismiss message")} onClick={() => setMessage(null)} type="button"><X size={16} /></button>
          </div>
        )}

        {activeTab === "requests" && (
          <Panel>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {[
                  ["all", "All Requests"], ["pending", "Pending"], ["processing", "Processing"],
                  ["ready_for_pickup", "Ready for Pickup"], ["picked_up", "Picked Up"], ["rejected", "Declined"],
                ].map(([value, label]) => (
                  <button className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${requestFilter === value ? "border-[#1a2530] bg-[#1a2530] text-white" : "border-slate-200 bg-white text-slate-600 hover:bg-muted hover:text-foreground"}`} key={value} onClick={() => setRequestFilter(value)} type="button">{t(label)}</button>
                ))}
              </div>
              <label className="relative block w-full sm:w-72">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input className={`${inputClass} pl-9`} onChange={(event) => setRequestSearch(event.target.value)} placeholder={t("Search Tracking ID, resident, document...")} value={requestSearch} />
              </label>
            </div>
            <div className="overflow-x-auto">
              <table className={tableClass}>
                <thead><tr>{["Tracking ID", "Applicant", "Document Requested", "Date Filed", "Fee", "Status", "Action"].map((item) => <th className={thClass} key={item}>{t(item)}</th>)}</tr></thead>
                <tbody>
                  {requests.length ? requests.map((item) => (
                    <tr key={item.id}>
                      <td className={`${tdClass} font-bold text-[#555]`}>{item.reference_no}</td>
                      <td className={tdClass}><strong className="text-slate-900">{item.resident_name}</strong><span className="mt-1 block text-xs text-slate-500">{item.resident_email}</span>{item.resident_phone && <span className="block text-xs text-slate-500">{item.resident_phone}</span>}</td>
                      <td className={tdClass}><strong className="text-slate-900">{item.doc_name}</strong><span className="mt-1 block max-w-56 text-xs text-slate-500">{t("Purpose")}: {item.purpose}</span></td>
                      <td className={tdClass}>{prettyDate(item.created_at, true, locale)}</td>
                      <td className={tdClass}>₱{Number(item.fee_amount).toFixed(2)}</td>
                      <td className={tdClass}><StatusBadge value={item.status} /></td>
                      <td className={tdClass}>{item.status === "picked_up" ? <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-800"><BadgeCheck size={15} /> {t("Validated by QR")}</span> : <button className={`${actionClass} border-emerald-200 text-emerald-800`} onClick={() => openRequest(item)} type="button">{t("Review & Process")}</button>}</td>
                    </tr>
                  )) : <EmptyRow colSpan={7} text={t("No document requests found.")} />}
                </tbody>
              </table>
            </div>
          </Panel>
        )}

        {activeTab === "pickup" && (
          <Panel>
            <div className="mx-auto max-w-3xl text-center">
              <h2 className="text-lg font-bold text-[#1a2530]">{t("Validate Document Pickup")}</h2>
              <p className="mt-1.5 text-sm text-slate-600">{t("Scan the resident’s QR code or enter their Tracking ID to confirm document pickup.")}</p>
              <div className="my-5 flex flex-wrap justify-center gap-2">
                {!cameraActive ? <button className="inline-flex min-h-10 items-center gap-2 rounded-md bg-[#555] px-4 text-sm font-bold text-white hover:bg-[#424242]" onClick={startScanner} type="button"><Camera size={17} /> {t("Scan with Camera")}</button> : <button className="inline-flex min-h-10 items-center gap-2 rounded-md border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700" onClick={() => void stopScanner()} type="button">{t("Stop Camera")}</button>}
                <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-md border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-muted hover:text-foreground">
                  <FileImage size={17} /> {t("Choose QR Image")}
                  <input accept="image/*" className="sr-only" onChange={(event) => { void scanQrImage(event.target.files?.[0]); event.currentTarget.value = ""; }} type="file" />
                </label>
              </div>
              <div className={`mx-auto mb-4 max-w-xl rounded-md border border-slate-200 bg-slate-50 p-3 ${cameraActive ? "block" : "hidden"}`}>
                <div className="mx-auto max-w-md overflow-hidden rounded-md" id="admin-pickup-reader" style={{ transform: cameraOrientation === "mirrored" ? "scaleX(-1)" : undefined }} />
                <div className="mt-3 flex items-center justify-center gap-2 text-xs text-slate-600">
                  <span>{t("Camera view")}:</span>
                  {(["normal", "mirrored"] as const).map((mode) => <button className={`rounded border px-2.5 py-1.5 capitalize ${cameraOrientation === mode ? "border-[#555] bg-[#555] text-white" : "border-slate-300 bg-white"}`} key={mode} onClick={() => setCameraOrientation(mode)} type="button">{t(mode)}</button>)}
                </div>
              </div>
              {pickupMessage && <div className={`mb-4 rounded-md border px-3 py-2.5 text-left text-sm ${pickupMessage.tone === "success" ? "border-emerald-200 bg-emerald-50 text-emerald-900" : "border-rose-200 bg-rose-50 text-rose-900"}`} role="status">{t(pickupMessage.text)}</div>}
              <form className="mx-auto flex max-w-2xl flex-col gap-2 sm:flex-row" onSubmit={(event) => { event.preventDefault(); void validatePickup(pickupValue); }}>
                <input autoComplete="off" className={inputClass} onChange={(event) => setPickupValue(event.target.value)} placeholder={t("Enter Tracking ID or paste pickup QR value")} value={pickupValue} />
                <button className="min-h-10 shrink-0 rounded-md bg-[#555] px-4 text-sm font-bold text-white hover:bg-[#424242]" type="submit">{t("Validate Pickup")}</button>
              </form>
            </div>
          </Panel>
        )}

        {activeTab === "documents" && (
          <Panel>
            <h2 className="mb-1 text-lg font-bold text-[#1a2530]">{t("Manage Document Types, Fees & Processing Times")}</h2>
            <p className="mb-5 text-sm text-slate-600">{t("Changes to pricing and availability appear on the resident document request form.")}</p>
            <div className="overflow-x-auto">
              <table className={tableClass}>
                <thead><tr>{["Code", "Document Name", "Fee / Price", "Processing Time", "Validity", "Status", "Action"].map((item) => <th className={thClass} key={item}>{t(item)}</th>)}</tr></thead>
                <tbody>{documents.length ? documents.map((item) => (
                  <tr key={item.id}>
                    <td className={tdClass}><code className="text-xs">{item.code}</code></td>
                    <td className={`${tdClass} font-semibold text-slate-900`}>{item.icon} {item.name}</td>
                    <td className={`${tdClass} font-bold text-blue-800`}>₱{Number(item.fee_amount).toFixed(2)}</td>
                    <td className={tdClass}>{item.processing_time}</td>
                    <td className={tdClass}>{item.validity}</td>
                    <td className={tdClass}><StatusBadge value={item.status} /></td>
                    <td className={tdClass}><button className={actionClass} onClick={() => openDocument(item)} type="button">{t("Edit Price & Time")}</button></td>
                  </tr>
                )) : <EmptyRow colSpan={7} text={t("No document types were found.")} />}</tbody>
              </table>
            </div>
          </Panel>
        )}

        {activeTab === "announcements" && (
          <Panel>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
              <div><h2 className="text-lg font-bold text-[#1a2530]">{t("Barangay Announcements")}</h2><p className="mt-1 text-sm text-slate-500">{t("Manage the official notices shown on the resident portal.")}</p></div>
              <button className="inline-flex min-h-10 items-center gap-2 rounded-md bg-[#1a2530] px-4 text-sm font-bold text-white hover:bg-slate-700" onClick={() => openAnnouncement()} type="button"><Plus size={16} /> {t("Publish Announcement")}</button>
            </div>
            <div className="overflow-x-auto">
              <table className={tableClass}>
                <thead><tr>{["ID", "Title", "Published By", "Created Date", "Updated Date", "Actions"].map((item) => <th className={thClass} key={item}>{t(item)}</th>)}</tr></thead>
                <tbody>{announcements.length ? announcements.map((item) => (
                  <tr key={item.id}>
                    <td className={tdClass}>#{item.id}</td>
                    <td className={tdClass}><strong className="text-slate-900">{item.title}</strong><span className="mt-1 block text-xs capitalize text-slate-500">{item.category}</span></td>
                    <td className={tdClass}>{item.created_by_name}</td>
                    <td className={tdClass}>{prettyDate(item.created_at, true, locale)}</td>
                    <td className={tdClass}>{prettyDate(item.updated_at, true, locale)}</td>
                    <td className={tdClass}><button className={actionClass} onClick={() => openAnnouncement(item)} type="button">{t("Edit")}</button><button className={`${actionClass} border-rose-200 text-rose-700`} onClick={() => void deleteAnnouncement(item)} type="button"><Trash2 size={13} /> {t("Delete")}</button></td>
                  </tr>
                )) : <EmptyRow colSpan={6} text={t("No announcements published yet.")} />}</tbody>
              </table>
            </div>
          </Panel>
        )}

        {activeTab === "residents" && (
          <Panel>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div><h2 className="text-lg font-bold text-[#1a2530]">{t("Registered Resident Accounts")}</h2><p className="mt-1 text-sm text-slate-500">{t("Review profiles, account status, and submitted ID images.")}</p></div>
              <label className="relative block w-full sm:w-72"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} /><input className={`${inputClass} pl-9`} onChange={(event) => searchResidents(event.target.value)} placeholder={t("Search name, email, phone...")} value={residentSearch} /></label>
            </div>
            <div className="overflow-x-auto">
              <table className={tableClass}>
                <thead><tr>{["Resident", "Email / Phone", "Address", "Status", "Profile / ID Images", "Actions"].map((item) => <th className={thClass} key={item}>{t(item)}</th>)}</tr></thead>
                <tbody>{residents.length ? residents.map((resident) => (
                  <tr key={resident.id}>
                    <td className={tdClass}><strong className="text-slate-900">{resident.full_name}</strong><span className="mt-1 block text-xs text-slate-500"># {resident.id.slice(0, 8)}</span></td>
                    <td className={tdClass}>{resident.email}<span className="mt-1 block text-xs text-slate-500">{resident.mobile_phone || t("No phone")}</span></td>
                    <td className={tdClass}>{resident.address || t("N/A")}</td>
                    <td className={tdClass}><StatusBadge value={resident.status} /></td>
                    <td className={tdClass}>
                      <div className="flex items-start gap-2">
                        {resident.profile_pic_url && <a href={resident.profile_pic_url} rel="noreferrer" target="_blank"><Image alt={t("Resident profile photo")} className="size-12 rounded-full border border-slate-200 object-cover" height={48} src={resident.profile_pic_url} unoptimized width={48} /></a>}
                        {resident.valid_id_front_url ? <a href={resident.valid_id_front_url} rel="noreferrer" target="_blank"><Image alt={t("Resident ID front")} className="h-12 w-[68px] rounded border border-slate-200 object-cover" height={48} src={resident.valid_id_front_url} unoptimized width={68} /></a> : <span className="grid h-12 w-[68px] place-items-center rounded border border-dashed border-slate-300 text-[10px] text-slate-400">{t("Front unavailable")}</span>}
                        {resident.valid_id_back_url ? <a href={resident.valid_id_back_url} rel="noreferrer" target="_blank"><Image alt={t("Resident ID back")} className="h-12 w-[68px] rounded border border-slate-200 object-cover" height={48} src={resident.valid_id_back_url} unoptimized width={68} /></a> : <span className="grid h-12 w-[68px] place-items-center rounded border border-dashed border-slate-300 text-[10px] text-slate-400">{t("Back unavailable")}</span>}
                      </div>
                    </td>
                    <td className={tdClass}>
                      <button className={actionClass} onClick={() => { setResidentDraft({ ...resident }); setResidentPassword(""); }} type="button">{t("Edit Info")}</button>
                      <button className={`${actionClass} ${resident.status === "active" ? "" : "border-emerald-200 text-emerald-800"}`} onClick={() => void changeResidentStatus(resident, resident.status === "active" ? "disabled" : "active")} type="button">{t(resident.status === "active" ? "Disable" : "Enable")}</button>
                      <button className={`${actionClass} border-rose-200 text-rose-700`} onClick={() => void deleteResident(resident)} type="button"><Trash2 size={13} /> {t("Delete")}</button>
                    </td>
                  </tr>
                )) : <EmptyRow colSpan={6} text={t("No registered resident accounts found.")} />}</tbody>
              </table>
            </div>
          </Panel>
        )}

        {activeTab === "staff" && role === "admin" && (
          <Panel>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div><h2 className="text-lg font-bold text-[#1a2530]">{t("Registered Admin & Staff Accounts")}</h2><p className="mt-1 text-sm text-slate-500">{t("Only Master Administrators can manage staff accounts.")}</p></div>
              <div className="flex flex-wrap gap-2">
                <button className={actionClass} onClick={() => { setNewMasterEmail(email); setEmailDialog(true); }} type="button">{t("Change Master Admin Email")}</button>
                <button className="inline-flex min-h-9 items-center gap-1.5 rounded-md bg-[#555] px-3 py-2 text-xs font-bold text-white hover:bg-[#424242]" onClick={() => { setStaffDraft({ fullName: "", email: "", password: "", role: "staff" }); setStaffDialog(true); }} type="button"><Plus size={14} /> {t("Register New Admin / Staff")}</button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className={tableClass}>
                <thead><tr>{["Full Name", "Email", "Role", "Status", "Last Login", "Actions"].map((item) => <th className={thClass} key={item}>{t(item)}</th>)}</tr></thead>
                <tbody>{staff.length ? staff.map((account) => (
                  <tr key={account.id}>
                    <td className={`${tdClass} font-semibold text-slate-900`}>{account.full_name}</td>
                    <td className={tdClass}>{account.email || t("Email unavailable")}</td>
                    <td className={tdClass}><span className={`rounded-full px-2.5 py-1 text-[11px] font-bold uppercase text-white ${account.role === "admin" ? "bg-blue-700" : "bg-slate-700"}`}>{t(account.role === "admin" ? "Admin" : "Staff")}</span></td>
                    <td className={tdClass}><StatusBadge value={account.status} /></td>
                    <td className={tdClass}>{prettyDate(account.last_login, true, locale)}</td>
                    <td className={tdClass}>{account.role === "staff" ? <>
                      <button className={actionClass} onClick={() => { setPasswordTarget(account); setStaffPassword(""); }} type="button"><KeyRound size={13} /> {t("Change Password")}</button>
                      <button className={`${actionClass} ${account.status === "disabled" ? "border-emerald-200 text-emerald-800" : ""}`} onClick={() => void changeStaffStatus(account, account.status === "active" ? "disabled" : "active")} type="button">{t(account.status === "active" ? "Disable" : "Enable")}</button>
                      <button className={`${actionClass} border-rose-200 text-rose-700`} onClick={() => void deleteStaff(account)} type="button"><Trash2 size={13} /> {t("Delete")}</button>
                    </> : <span className="text-xs text-slate-500">{t("Master Admin account")}</span>}</td>
                  </tr>
                )) : <EmptyRow colSpan={6} text={t("No admin or staff accounts found.")} />}</tbody>
              </table>
            </div>
          </Panel>
        )}
      </main>

      {requestDraft && (
        <Modal onClose={() => setRequestDraft(null)} title="Handle Request & Send Notification">
          <div className="mb-5 space-y-2 rounded-md bg-slate-50 p-4 text-sm text-slate-700">
            <p><strong>{t("Tracking ID")}:</strong> <span className="font-bold text-[#555]">{requestDraft.reference_no}</span></p>
            <p><strong>{t("Applicant")}:</strong> {requestDraft.resident_name} ({requestDraft.resident_email}) {requestDraft.resident_phone && `| ${requestDraft.resident_phone}`}</p>
            <p><strong>{t("Document")}:</strong> {requestDraft.doc_name} ({requestDraft.copies} {t("copy/ies")}) - ₱{Number(requestDraft.fee_amount).toFixed(2)}</p>
            <p><strong>{t("Purpose")}:</strong> {requestDraft.purpose}</p>
            <p><strong>{t("Additional Notes")}:</strong> <span className="whitespace-pre-wrap">{requestDraft.notes || t("None provided")}</span></p>
            {requestDraft.attachment_url && <p><strong>{t("Attachment")}:</strong> <a className="font-semibold text-blue-700 underline" href={requestDraft.attachment_url} rel="noreferrer" target="_blank">{t("View uploaded document")}</a></p>}
          </div>
          <form className="space-y-4" onSubmit={saveRequest}>
            <Field label="Update Request Status *"><select className={inputClass} onChange={(event) => setRequestStatus(event.target.value)} value={requestStatus}><option value="pending">{t("Pending Verification")}</option><option value="processing">{t("Processing (Accepted)")}</option><option value="ready_for_pickup">{t("Ready for Pickup")}</option><option value="rejected">{t("Decline / Reject Request")}</option></select></Field>
            <Field label="Target Pickup Date"><input className={inputClass} onChange={(event) => setPickupDate(event.target.value)} type="date" value={pickupDate} /></Field>
            <Field label="Staff Remarks / Instructions"><textarea className={`${inputClass} min-h-20 resize-y`} onChange={(event) => setRemarks(event.target.value)} placeholder={t("Please bring 1 valid ID upon pickup.")} value={remarks} /></Field>
            {(requestStatus === "rejected" || requestStatus === "cancelled") && <Field label="Reason for Declining (emailed to resident) *"><textarea className={`${inputClass} min-h-20 resize-y border-rose-200`} onChange={(event) => setDeclineReason(event.target.value)} required placeholder={t("Explain what needs to be corrected.")} value={declineReason} /></Field>}
            <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row">
              <button className="min-h-10 flex-1 rounded-md border border-slate-300 px-4 text-sm font-semibold" onClick={() => setRequestDraft(null)} type="button">{t("Cancel")}</button>
              <button className="min-h-10 flex-[2] rounded-md bg-[#555] px-4 text-sm font-bold text-white disabled:opacity-50" disabled={busy} type="submit">{busy ? t("Saving...") : t("Save & Send Email Notification")}</button>
            </div>
          </form>
        </Modal>
      )}

      {documentDraft && (
        <Modal onClose={() => setDocumentDraft(null)} title="Edit Document Settings & Price">
          <form className="space-y-4" onSubmit={saveDocument}>
            <Field label="Document Name"><input className={`${inputClass} bg-slate-100`} readOnly value={`${documentDraft.icon} ${documentDraft.name}`} /></Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Price / Fee (₱) *"><input className={inputClass} min="0" onChange={(event) => setDocumentDraft({ ...documentDraft, fee_amount: Number(event.target.value) })} required step="0.01" type="number" value={documentDraft.fee_amount} /></Field>
              <Field label="Preferred Processing Time *"><input className={inputClass} onChange={(event) => setDocumentDraft({ ...documentDraft, processing_time: event.target.value })} required value={documentDraft.processing_time} /></Field>
            </div>
            <Field label="Validity Period"><input className={inputClass} onChange={(event) => setDocumentDraft({ ...documentDraft, validity: event.target.value })} value={documentDraft.validity} /></Field>
            <Field label="Requirements Checklist (one per line)"><textarea className={`${inputClass} min-h-24 resize-y`} onChange={(event) => setRequirementsText(event.target.value)} value={requirementsText} /></Field>
            <Field label="Description"><textarea className={`${inputClass} min-h-20 resize-y`} onChange={(event) => setDocumentDraft({ ...documentDraft, description: event.target.value })} value={documentDraft.description} /></Field>
            <Field label="Document Availability"><select className={inputClass} onChange={(event) => setDocumentDraft({ ...documentDraft, status: event.target.value as DocumentType["status"] })} value={documentDraft.status}><option value="active">{t("Active (Available on portal)")}</option><option value="inactive">{t("Disabled (Hidden from portal)")}</option></select></Field>
            <button className="min-h-11 w-full rounded-md bg-[#555] px-4 text-sm font-bold text-white disabled:opacity-50" disabled={busy} type="submit">{busy ? t("Saving...") : t("Save Document Settings")}</button>
          </form>
        </Modal>
      )}

      {announcementDraft && (
        <Modal onClose={() => setAnnouncementDraft(null)} title={announcementDraft.id ? "Edit Announcement" : "Publish New Announcement"} wide>
          <p className="mb-4 text-sm text-slate-500">{t("This announcement appears in Official Barangay Announcements on the resident portal.")}</p>
          <form className="space-y-4" onSubmit={saveAnnouncement}>
            <Field label="Announcement Title *"><input className={inputClass} maxLength={255} onChange={(event) => setAnnouncementDraft({ ...announcementDraft, title: event.target.value })} required value={announcementDraft.title} /></Field>
            <Field label="Announcement Content *"><textarea className={`${inputClass} min-h-44 resize-y`} onChange={(event) => setAnnouncementDraft({ ...announcementDraft, content: event.target.value })} required value={announcementDraft.content} /></Field>
            <Field label="Category / Type"><select className={inputClass} onChange={(event) => setAnnouncementDraft({ ...announcementDraft, category: event.target.value })} value={announcementDraft.category}>
              <option value="general">{t("General Notice")}</option><option value="health">{t("Health & Safety")}</option><option value="livelihood">{t("Livelihood & Employment")}</option><option value="event">{t("Community Event")}</option><option value="advisory">{t("Advisory")}</option><option value="services">{t("Document Services")}</option>
            </select></Field>
            <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row">
              <button className="min-h-10 flex-1 rounded-md border border-slate-300 px-4 text-sm font-semibold" onClick={() => setAnnouncementDraft(null)} type="button">{t("Cancel")}</button>
              <button className="min-h-10 flex-1 rounded-md bg-[#555] px-4 text-sm font-bold text-white disabled:opacity-50" disabled={busy} type="submit">{busy ? t("Saving...") : announcementDraft.id ? t("Save Changes") : t("Publish Announcement")}</button>
            </div>
          </form>
        </Modal>
      )}

      {residentDraft && (
        <Modal onClose={() => { setResidentDraft(null); setResidentPassword(""); }} title="Edit Resident Information" wide>
          <form className="space-y-4" onSubmit={saveResident}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="First Name *"><input className={inputClass} onChange={(event) => setResidentDraft({ ...residentDraft, first_name: event.target.value })} required value={residentDraft.first_name} /></Field>
              <Field label="Middle Name"><input className={inputClass} onChange={(event) => setResidentDraft({ ...residentDraft, middle_name: event.target.value })} value={residentDraft.middle_name || ""} /></Field>
              <Field label="Last Name *"><input className={inputClass} onChange={(event) => setResidentDraft({ ...residentDraft, last_name: event.target.value })} required value={residentDraft.last_name} /></Field>
              <Field label="Suffix"><input className={inputClass} onChange={(event) => setResidentDraft({ ...residentDraft, suffix: event.target.value })} placeholder="Jr., III" value={residentDraft.suffix || ""} /></Field>
              <Field label="Email Address *"><input className={inputClass} onChange={(event) => setResidentDraft({ ...residentDraft, email: event.target.value })} required type="email" value={residentDraft.email} /></Field>
              <Field label="Mobile Phone"><input className={inputClass} maxLength={16} onChange={(event) => setResidentDraft({ ...residentDraft, mobile_phone: event.target.value })} placeholder="09XX-XXX-YYYY" value={residentDraft.mobile_phone || ""} /></Field>
            </div>
            <Field label="Street Address"><input className={inputClass} onChange={(event) => setResidentDraft({ ...residentDraft, street_address: event.target.value })} value={residentDraft.street_address || ""} /></Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Employment Status *"><select className={inputClass} onChange={(event) => setResidentDraft({ ...residentDraft, employment_status: event.target.value as Resident["employment_status"] })} value={residentDraft.employment_status}><option value="unemployed">{t("Unemployed")}</option><option value="student">{t("Student")}</option><option value="employed">{t("Employed")}</option></select></Field>
              {residentDraft.employment_status === "employed" && <Field label="Occupation *"><input className={inputClass} onChange={(event) => setResidentDraft({ ...residentDraft, occupation: event.target.value })} required value={residentDraft.occupation || ""} /></Field>}
            </div>
            <Field label="Change Password"><input autoComplete="new-password" className={inputClass} minLength={6} onChange={(event) => setResidentPassword(event.target.value)} placeholder={t("Leave blank to keep current password")} type="password" value={residentPassword} /></Field>
            <button className="min-h-11 w-full rounded-md bg-[#555] px-4 text-sm font-bold text-white disabled:opacity-50" disabled={busy} type="submit">{busy ? t("Saving...") : t("Save Resident Info")}</button>
          </form>
        </Modal>
      )}

      {staffDialog && activeTab === "staff" && role === "admin" && (
        <Modal onClose={() => setStaffDialog(false)} title="Register New Admin / Staff Account">
          <p className="mb-4 text-sm text-slate-500">{t("Create an administrative account. This form is only available to active Master Administrators.")}</p>
          <form className="space-y-4" onSubmit={createStaff}>
            <Field label="Full Name *"><input className={inputClass} onChange={(event) => setStaffDraft({ ...staffDraft, fullName: event.target.value })} required value={staffDraft.fullName} /></Field>
            <Field label="Email Address (for login OTP) *"><input className={inputClass} onChange={(event) => setStaffDraft({ ...staffDraft, email: event.target.value })} required type="email" value={staffDraft.email} /></Field>
            <Field label="Access Role *"><select className={inputClass} onChange={(event) => setStaffDraft({ ...staffDraft, role: event.target.value as AdminRole })} value={staffDraft.role}><option value="staff">{t("Staff Officer")}</option><option value="admin">{t("Master Administrator")}</option></select></Field>
            <Field label="Account Password *"><input autoComplete="new-password" className={inputClass} minLength={8} onChange={(event) => setStaffDraft({ ...staffDraft, password: event.target.value })} required type="password" value={staffDraft.password} /></Field>
            <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row"><button className="min-h-10 flex-1 rounded-md border border-slate-300 text-sm font-semibold" onClick={() => setStaffDialog(false)} type="button">{t("Cancel")}</button><button className="min-h-10 flex-1 rounded-md bg-[#555] text-sm font-bold text-white disabled:opacity-50" disabled={busy} type="submit">{busy ? t("Creating...") : t("Create Admin Account")}</button></div>
          </form>
        </Modal>
      )}
      {passwordTarget && (
        <Modal onClose={() => setPasswordTarget(null)} title={`Change Password: ${passwordTarget.full_name}`}>
          <form className="space-y-4" onSubmit={saveStaffPassword}>
            <Field label="New Password *"><input autoComplete="new-password" className={inputClass} minLength={6} onChange={(event) => setStaffPassword(event.target.value)} required type="password" value={staffPassword} /></Field>
            <button className="min-h-11 w-full rounded-md bg-[#555] px-4 text-sm font-bold text-white disabled:opacity-50" disabled={busy} type="submit">{busy ? t("Updating...") : t("Update Staff Password")}</button>
          </form>
        </Modal>
      )}
      {emailDialog && (
        <Modal onClose={() => setEmailDialog(false)} title="Change Master Admin Email">
          <p className="mb-4 text-sm text-slate-500">{t("The new email receives your security code on future logins.")}</p>
          <form className="space-y-4" onSubmit={saveMasterEmail}>
            <Field label="New Email Address *"><input className={inputClass} onChange={(event) => setNewMasterEmail(event.target.value)} required type="email" value={newMasterEmail} /></Field>
            <button className="min-h-11 w-full rounded-md bg-[#555] px-4 text-sm font-bold text-white disabled:opacity-50" disabled={busy} type="submit">{busy ? t("Updating...") : t("Update Email")}</button>
          </form>
        </Modal>
      )}
    </div>
  );
}

function StatCard({ label, value, color = "gray" }: { label: string; value: number; color?: "gray" | "green" | "blue" }) {
  const border = color === "green" ? "border-emerald-500" : color === "blue" ? "border-blue-500" : "border-[#555]";
  return <div className={`rounded-[10px] border-l-[5px] ${border} bg-white p-3.5 shadow-sm sm:p-5`}><p className="text-[10px] font-bold uppercase tracking-wide text-slate-500 sm:text-xs">{label}</p><p className="mt-1 text-2xl font-extrabold text-[#2d3748] sm:text-[1.8rem]">{value}</p></div>;
}

function Panel({ children }: { children: ReactNode }) {
  return <section className="mb-6 rounded-[10px] bg-white p-4 shadow-[0_2px_10px_rgba(0,0,0,.04)] sm:p-6">{children}</section>;
}

function EmptyRow({ colSpan, text }: { colSpan: number; text: string }) {
  return <tr><td className="px-4 py-10 text-center text-sm text-slate-500" colSpan={colSpan}>{text}</td></tr>;
}

