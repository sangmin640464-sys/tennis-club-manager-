import { useState, useMemo, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  ArrowLeft,
  TrendingUp,
  TrendingDown,
  Wallet,
  BarChart3,
  Plus,
  Trash2,
  Camera,
  MessageSquare,
  Sparkles,
  Loader2,
  Search,
  FileText,
  Printer,
  Pencil,
} from "lucide-react";
import { Link } from "wouter";
import { useAdmin } from "@/contexts/admin-context";
import type { Payment, Member, InsertPayment, ClubSettings } from "@shared/schema";

const FLOW_OPTIONS = [
  { value: "income", label: "수입 (+)" },
  { value: "expense", label: "지출 (-)" },
];

const CATEGORY_OPTIONS = {
  income: ["월회비", "행사비", "후원금", "기타수입"],
  expense: ["운영비", "행사비", "장비구입", "기타지출"],
};

interface ParsedTransaction {
  date: string;
  amount: number;
  vendor: string;
  description: string;
  flow: "income" | "expense";
  category: string;
}

export default function Payments() {
  const { isAdmin } = useAdmin();
  const { toast } = useToast();
  const [flow, setFlow] = useState<"income" | "expense">("income");
  const [category, setCategory] = useState("월회비");
  const [customCategory, setCustomCategory] = useState("");
  const [isCustomCategory, setIsCustomCategory] = useState(false);
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [description, setDescription] = useState("");
  const [memberId, setMemberId] = useState("");
  const [paymentText, setPaymentText] = useState("");
  const [isParsingText, setIsParsingText] = useState(false);
  const [receiptPreview, setReceiptPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [searchQuery, setSearchQuery] = useState("");
  const [filterYear, setFilterYear] = useState("all");
  const [filterMonth, setFilterMonth] = useState("all");
  const [showAuditReport, setShowAuditReport] = useState(false);
  const [auditYear, setAuditYear] = useState(new Date().getFullYear().toString());
  const [editingPayment, setEditingPayment] = useState<Payment | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [viewingPayment, setViewingPayment] = useState<Payment | null>(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);

  const { data: payments = [], isLoading: paymentsLoading } = useQuery<Payment[]>({
    queryKey: ["/api/payments"],
  });

  const { data: members = [] } = useQuery<Member[]>({
    queryKey: ["/api/members"],
  });

  const { data: clubSettings } = useQuery<ClubSettings[]>({
    queryKey: ["/api/club-settings"],
  });

  const createPayment = useMutation({
    mutationFn: async (data: InsertPayment) => {
      return apiRequest("POST", "/api/payments", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/payments"] });
      toast({ title: "등록되었습니다" });
      resetForm();
    },
    onError: () => {
      toast({ title: "등록에 실패했습니다", variant: "destructive" });
    },
  });

  const updatePayment = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: InsertPayment }) => {
      return apiRequest("PATCH", `/api/payments/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/payments"] });
      toast({ title: "수정되었습니다" });
      setIsEditDialogOpen(false);
      setEditingPayment(null);
      resetEditForm();
    },
    onError: () => {
      toast({ title: "수정에 실패했습니다", variant: "destructive" });
    },
  });

  const deletePayment = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/payments/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/payments"] });
      toast({ title: "삭제되었습니다" });
    },
    onError: () => {
      toast({ title: "삭제에 실패했습니다", variant: "destructive" });
    },
  });

  const resetForm = () => {
    setAmount("");
    setDescription("");
    setMemberId("");
    setPaymentText("");
    setReceiptPreview(null);
    setFlow("income");
    setCategory("월회비");
    setCustomCategory("");
    setIsCustomCategory(false);
    setDate(new Date().toISOString().split("T")[0]);
  };

  const resetEditForm = () => {
    setEditingPayment(null);
  };

  const handleEdit = (payment: Payment) => {
    setEditingPayment(payment);
    // 수정 폼에 현재 값 설정
    setDate(payment.date);
    setAmount(String(payment.amount));
    setFlow(payment.flow);
    
    // 현재 분류가 기본 목록에 있는지 확인
    const isInDefaultCategories = CATEGORY_OPTIONS[payment.flow].includes(payment.category);
    if (isInDefaultCategories) {
      setCategory(payment.category);
      setIsCustomCategory(false);
      setCustomCategory("");
    } else {
      setIsCustomCategory(true);
      setCustomCategory(payment.category);
      setCategory(CATEGORY_OPTIONS[payment.flow][0]); // 기본값으로 설정
    }
    
    setMemberId(payment.memberId || "none");
    setDescription(payment.description || "");
    setIsEditDialogOpen(true);
  };

  const handleEditSubmit = () => {
    if (!editingPayment) return;
    if (!amount || Number(amount) <= 0) {
      toast({ title: "금액을 입력해주세요", variant: "destructive" });
      return;
    }

    const finalCategory = isCustomCategory && customCategory.trim() ? customCategory.trim() : category;

    updatePayment.mutate({
      id: editingPayment.id,
      data: {
        memberId: memberId && memberId !== "none" ? memberId : null,
        amount: Number(amount),
        flow,
        category: finalCategory,
        type: "membership",
        status: "paid",
        date,
        description: description || null,
      },
    });
  };

  const applyParsedData = (parsed: ParsedTransaction) => {
    setDate(parsed.date);
    setAmount(String(parsed.amount));
    setFlow(parsed.flow);
    setCategory(parsed.category);
    setDescription(parsed.vendor ? `${parsed.vendor} - ${parsed.description}` : parsed.description);
    toast({ title: "AI가 정보를 추출했습니다. 확인 후 등록해주세요." });
  };


  const handleParseText = async () => {
    if (!paymentText.trim()) {
      toast({ title: "결제 문자를 입력해주세요", variant: "destructive" });
      return;
    }

    setIsParsingText(true);
    try {
      const response = await apiRequest("POST", "/api/ai/parse-text", { text: paymentText });
      const parsed = await response.json() as ParsedTransaction;
      applyParsedData(parsed);
    } catch (error) {
      toast({ title: "문자 분석에 실패했습니다", variant: "destructive" });
    } finally {
      setIsParsingText(false);
    }
  };

  const handleSubmit = () => {
    if (!amount || Number(amount) <= 0) {
      toast({ title: "금액을 입력해주세요", variant: "destructive" });
      return;
    }

    const finalCategory = isCustomCategory && customCategory.trim() ? customCategory.trim() : category;
    
    createPayment.mutate({
      memberId: memberId && memberId !== "none" ? memberId : null,
      amount: Number(amount),
      flow,
      category: finalCategory,
      type: "membership",
      status: "paid",
      date,
      description: description || null,
    });
  };

  const handleDelete = (id: string) => {
    if (window.confirm("이 내역을 삭제하시겠습니까?")) {
      deletePayment.mutate(id);
    }
  };

  const stats = useMemo(() => {
    const totalIncome = payments
      .filter((p) => p.flow === "income")
      .reduce((sum, p) => sum + p.amount, 0);
    const totalExpense = payments
      .filter((p) => p.flow === "expense")
      .reduce((sum, p) => sum + p.amount, 0);
    const totalUnpaid = members.reduce((sum, m) => sum + m.unpaidAmount, 0);
    const balance = totalIncome - totalExpense;
    const totalAssets = balance;

    return { totalIncome, totalExpense, balance, totalAssets, totalUnpaid };
  }, [payments, members]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("ko-KR").format(amount) + "원";
  };

  const getMemberName = (memberId: string | null) => {
    if (!memberId) return "-";
    const member = members.find((m) => m.id === memberId);
    return member?.name || "-";
  };

  const availableMonths = useMemo(() => {
    const monthSet = new Set<string>();
    payments.forEach((p) => {
      const yearMonth = p.date.substring(0, 7);
      monthSet.add(yearMonth);
    });
    return Array.from(monthSet).sort().reverse();
  }, [payments]);

  const availableYears = useMemo(() => {
    const yearSet = new Set<string>();
    payments.forEach((p) => {
      const year = p.date.substring(0, 4);
      yearSet.add(year);
    });
    return Array.from(yearSet).sort().reverse();
  }, [payments]);

  const filteredPayments = useMemo(() => {
    let filtered = [...payments];

    if (filterYear !== "all") {
      filtered = filtered.filter((p) => p.date.startsWith(filterYear));
    }

    if (filterMonth !== "all") {
      filtered = filtered.filter((p) => {
        const paymentMonth = p.date.substring(5, 7);
        return paymentMonth === filterMonth;
      });
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter((p) => {
        const categoryMatch = p.category?.toLowerCase().includes(query) || false;
        const descMatch = p.description?.toLowerCase().includes(query) || false;
        const memberName = getMemberName(p.memberId)?.toLowerCase() || "";
        const memberMatch = memberName.includes(query);
        return categoryMatch || descMatch || memberMatch;
      });
    }

    return filtered.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [payments, filterYear, filterMonth, searchQuery, members]);

  const paymentsByMonth = useMemo(() => {
    const grouped: Record<string, Payment[]> = {};
    filteredPayments.forEach((p) => {
      const yearMonth = p.date.substring(0, 7);
      if (!grouped[yearMonth]) {
        grouped[yearMonth] = [];
      }
      grouped[yearMonth].push(p);
    });
    return grouped;
  }, [filteredPayments]);

  const sortedMonthKeys = useMemo(() => {
    return Object.keys(paymentsByMonth).sort().reverse();
  }, [paymentsByMonth]);

  const auditReportData = useMemo(() => {
    const yearPayments = payments.filter((p) => p.date.startsWith(auditYear));
    
    const monthlyData: Record<string, { income: number; expense: number }> = {};
    for (let i = 1; i <= 12; i++) {
      const monthKey = `${auditYear}-${String(i).padStart(2, "0")}`;
      monthlyData[monthKey] = { income: 0, expense: 0 };
    }

    yearPayments.forEach((p) => {
      const monthKey = p.date.substring(0, 7);
      if (monthlyData[monthKey]) {
        if (p.flow === "income") {
          monthlyData[monthKey].income += p.amount;
        } else {
          monthlyData[monthKey].expense += p.amount;
        }
      }
    });

    const totalIncome = yearPayments.filter((p) => p.flow === "income").reduce((s, p) => s + p.amount, 0);
    const totalExpense = yearPayments.filter((p) => p.flow === "expense").reduce((s, p) => s + p.amount, 0);

    const incomeByCategory: Record<string, number> = {};
    const expenseByCategory: Record<string, number> = {};
    yearPayments.forEach((p) => {
      if (p.flow === "income") {
        incomeByCategory[p.category] = (incomeByCategory[p.category] || 0) + p.amount;
      } else {
        expenseByCategory[p.category] = (expenseByCategory[p.category] || 0) + p.amount;
      }
    });

    return {
      monthlyData,
      totalIncome,
      totalExpense,
      balance: totalIncome - totalExpense,
      incomeByCategory,
      expenseByCategory,
    };
  }, [payments, auditYear]);

  const handlePrintAuditReport = () => {
    window.print();
  };

  const formatMonthLabel = (yearMonth: string) => {
    const [year, month] = yearMonth.split("-");
    return `${year}년 ${parseInt(month)}월`;
  };

  if (showAuditReport) {
    return (
      <div className="pb-0 min-h-full bg-background">
        <style>{`
          @media print {
            body * {
              visibility: hidden;
            }
            .pb-0, .pb-0 * {
              visibility: visible;
            }
            .pb-0 {
              position: absolute;
              left: 0;
              top: 0;
              width: 100%;
            }
            .print\\:hidden {
              display: none !important;
            }
            .print\\:block {
              display: block !important;
            }
          }
        `}</style>
        <div className="bg-muted/50 border-b print:bg-white print:border-0">
          <div className="p-6 max-w-4xl mx-auto">
            <div className="flex items-center gap-3 mb-4 mt-10 lg:mt-0 print:hidden">
              <Button variant="ghost" size="icon" onClick={() => setShowAuditReport(false)} data-testid="button-back-audit">
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <Button variant="outline" size="icon" onClick={handlePrintAuditReport} data-testid="button-print-audit">
                <Printer className="h-5 w-5" />
              </Button>
              <div className="text-center flex-1">
                <h1 className="text-xl font-bold">연간 감사 보고서</h1>
              </div>
            </div>

            <div className="flex items-center gap-2 mb-4 print:hidden">
              <Select value={auditYear} onValueChange={setAuditYear}>
                <SelectTrigger className="w-32" data-testid="select-audit-year">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="2026">2026년</SelectItem>
                  <SelectItem value="2027">2027년</SelectItem>
                  <SelectItem value="2028">2028년</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <div className="p-6 max-w-4xl mx-auto space-y-6 print:p-4 print:space-y-3 print:max-w-none">
          <div className="text-center mb-8 hidden print:block print:mb-3">
            <h1 className="text-xl font-bold mb-1">{clubSettings?.[0]?.clubName || "범서 테니스 클럽"}</h1>
            <h2 className="text-lg font-semibold">{auditYear}년 감사 보고서</h2>
            <p className="text-sm mt-2">범서 테니스 클럽의 회계 감사를 보고합니다.</p>
            <p className="text-xs text-muted-foreground mt-1">
              작성일: {new Date().toLocaleDateString("ko-KR")}
            </p>
          </div>

          <Card className="print:shadow-none print:border">
            <CardContent className="p-6 print:p-3">
              <h3 className="font-semibold text-lg mb-4 print:text-sm print:mb-2">연간 수입/지출 요약</h3>
              <div className="grid grid-cols-3 gap-4 text-center print:gap-2">
                <div className="p-4 bg-primary/10 rounded-lg print:p-2">
                  <p className="text-sm text-muted-foreground mb-1 print:text-xs print:mb-0">총 수입</p>
                  <p className="text-xl font-bold text-primary print:text-base">{formatCurrency(auditReportData.totalIncome)}</p>
                </div>
                <div className="p-4 bg-destructive/10 rounded-lg print:p-2">
                  <p className="text-sm text-muted-foreground mb-1 print:text-xs print:mb-0">총 지출</p>
                  <p className="text-xl font-bold text-destructive print:text-base">{formatCurrency(auditReportData.totalExpense)}</p>
                </div>
                <div className="p-4 bg-muted rounded-lg print:p-2">
                  <p className="text-sm text-muted-foreground mb-1 print:text-xs print:mb-0">잔액</p>
                  <p className={`text-xl font-bold print:text-base ${auditReportData.balance >= 0 ? "text-primary" : "text-destructive"}`}>
                    {formatCurrency(auditReportData.balance)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="print:shadow-none print:border">
            <CardContent className="p-6 print:p-3">
              <h3 className="font-semibold text-lg mb-4 print:text-sm print:mb-2">월별 수입/지출 내역</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm print:text-xs">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2 px-2 print:py-1 print:px-1">월</th>
                      <th className="text-right py-2 px-2 print:py-1 print:px-1">수입</th>
                      <th className="text-right py-2 px-2 print:py-1 print:px-1">지출</th>
                      <th className="text-right py-2 px-2 print:py-1 print:px-1">잔액</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(auditReportData.monthlyData).map(([month, data]) => {
                      const monthBalance = data.income - data.expense;
                      return (
                        <tr key={month} className="border-b">
                          <td className="py-2 px-2 print:py-1 print:px-1">{formatMonthLabel(month)}</td>
                          <td className="text-right py-2 px-2 text-primary print:py-1 print:px-1">
                            {data.income > 0 ? formatCurrency(data.income) : "-"}
                          </td>
                          <td className="text-right py-2 px-2 text-destructive print:py-1 print:px-1">
                            {data.expense > 0 ? formatCurrency(data.expense) : "-"}
                          </td>
                          <td className={`text-right py-2 px-2 font-medium print:py-1 print:px-1 ${monthBalance >= 0 ? "text-primary" : "text-destructive"}`}>
                            {data.income > 0 || data.expense > 0 ? formatCurrency(monthBalance) : "-"}
                          </td>
                        </tr>
                      );
                    })}
                    <tr className="font-bold bg-muted/50">
                      <td className="py-2 px-2 print:py-1 print:px-1">합계</td>
                      <td className="text-right py-2 px-2 text-primary print:py-1 print:px-1">{formatCurrency(auditReportData.totalIncome)}</td>
                      <td className="text-right py-2 px-2 text-destructive print:py-1 print:px-1">{formatCurrency(auditReportData.totalExpense)}</td>
                      <td className={`text-right py-2 px-2 print:py-1 print:px-1 ${auditReportData.balance >= 0 ? "text-primary" : "text-destructive"}`}>
                        {formatCurrency(auditReportData.balance)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 print:grid-cols-2 print:gap-2">
            <Card className="print:shadow-none print:border">
              <CardContent className="p-6 print:p-3">
                <h3 className="font-semibold text-lg mb-4 print:text-sm print:mb-2">수입 항목별 내역</h3>
                <div className="space-y-2 print:space-y-1">
                  {Object.entries(auditReportData.incomeByCategory).length === 0 ? (
                    <p className="text-muted-foreground text-sm print:text-xs">수입 내역이 없습니다</p>
                  ) : (
                    Object.entries(auditReportData.incomeByCategory)
                      .sort((a, b) => b[1] - a[1])
                      .map(([cat, amt]) => (
                        <div key={cat} className="flex justify-between items-center py-1 gap-2 print:py-0">
                          <span className="text-sm print:text-xs">{cat}</span>
                          <span className="font-medium text-primary print:text-xs">{formatCurrency(amt)}</span>
                        </div>
                      ))
                  )}
                </div>
              </CardContent>
            </Card>

            <Card className="print:shadow-none print:border">
              <CardContent className="p-6 print:p-3">
                <h3 className="font-semibold text-lg mb-4 print:text-sm print:mb-2">지출 항목별 내역</h3>
                <div className="space-y-2 print:space-y-1">
                  {Object.entries(auditReportData.expenseByCategory).length === 0 ? (
                    <p className="text-muted-foreground text-sm print:text-xs">지출 내역이 없습니다</p>
                  ) : (
                    Object.entries(auditReportData.expenseByCategory)
                      .sort((a, b) => b[1] - a[1])
                      .map(([cat, amt]) => (
                        <div key={cat} className="flex justify-between items-center py-1 gap-2 print:py-0">
                          <span className="text-sm print:text-xs">{cat}</span>
                          <span className="font-medium text-destructive print:text-xs">{formatCurrency(amt)}</span>
                        </div>
                      ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="mt-12 pt-8 border-t hidden print:block print:mt-4 print:pt-4">
            <div className="grid grid-cols-2 gap-8 print:gap-4">
              <div className="text-center">
                <p className="text-sm mb-8 print:text-xs print:mb-4">감사</p>
                <div className="border-t border-foreground pt-2 print:pt-1">
                  <p className="text-sm print:text-xs">서명</p>
                </div>
              </div>
              <div className="text-center">
                <p className="text-sm mb-8 print:text-xs print:mb-4">회장</p>
                <div className="border-t border-foreground pt-2 print:pt-1">
                  <p className="text-sm print:text-xs">서명</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-20 min-h-full bg-background">
      <div className="bg-muted/50 border-b">
        <div className="p-6 max-w-4xl mx-auto">
          <div className="flex items-center gap-3 mb-4">
            <Link href="/">
              <Button variant="ghost" size="icon" data-testid="button-back">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div className="text-center flex-1">
              <h1 className="text-xl font-bold" data-testid="text-page-title">범서클럽 회비 관리</h1>
              <p className="text-sm text-muted-foreground">클럽 자산 및 수입/지출을 관리합니다.</p>
            </div>
            <Button variant="outline" size="icon" className="mr-10" onClick={() => setShowAuditReport(true)} data-testid="button-audit-report">
              <FileText className="h-5 w-5" />
            </Button>
          </div>

          <Card className="bg-card/80 backdrop-blur">
            <CardContent className="p-4">
              <div className="text-center mb-4">
                <p className="text-xs text-muted-foreground mb-1">현재 총 자산</p>
                <p className="text-3xl font-bold" data-testid="text-total-assets">
                  {formatCurrency(stats.totalAssets)}
                </p>
                <p className="text-xs text-muted-foreground">
                  (미납포함: {formatCurrency(stats.totalAssets + stats.totalUnpaid)})
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="text-center p-3 rounded-lg bg-muted/50">
                  <p className="text-xs text-muted-foreground mb-1">수입</p>
                  <p className="text-lg font-semibold text-primary" data-testid="text-total-income">
                    {formatCurrency(stats.totalIncome)}
                  </p>
                </div>
                <div className="text-center p-3 rounded-lg bg-muted/50">
                  <p className="text-xs text-muted-foreground mb-1">지출</p>
                  <p className="text-lg font-semibold text-destructive" data-testid="text-total-expense">
                    {formatCurrency(stats.totalExpense)}
                  </p>
                </div>
                <div className="text-center p-3 rounded-lg bg-muted/50">
                  <p className="text-xs text-muted-foreground mb-1">잔조금</p>
                  <p className="text-lg font-semibold" data-testid="text-balance">
                    {formatCurrency(stats.balance)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="p-6 max-w-4xl mx-auto space-y-6">
        {isAdmin && (
          <Card>
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center gap-2 mb-4">
                <BarChart3 className="h-5 w-5 text-muted-foreground" />
                <h2 className="font-semibold">수입/지출 추가 (관리자 전용)</h2>
              </div>

              <Tabs defaultValue="manual" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-4">
                <TabsTrigger value="manual" data-testid="tab-manual">
                  <Plus className="h-4 w-4 mr-1" />
                  직접 입력
                </TabsTrigger>
                <TabsTrigger value="text" data-testid="tab-text">
                  <MessageSquare className="h-4 w-4 mr-1" />
                  결제 문자
                </TabsTrigger>
              </TabsList>

              <TabsContent value="text" className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-primary">
                    <Sparkles className="h-4 w-4" />
                    <span className="text-sm font-medium">AI 빠른 등록</span>
                  </div>
                  <Textarea
                    placeholder="은행이나 카드사에서 온 결제 문자를 붙여넣으세요.&#10;예: [신한카드] 홍길동님 15,000원 결제 승인 (스타벅스) 01/05 14:30"
                    value={paymentText}
                    onChange={(e) => setPaymentText(e.target.value)}
                    rows={4}
                    data-testid="input-payment-text"
                  />
                  <Button 
                    onClick={handleParseText}
                    disabled={isParsingText || !paymentText.trim()}
                    className="w-full"
                    data-testid="button-parse-text"
                  >
                    {isParsingText ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        AI가 분석 중...
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4 mr-2" />
                        AI로 자동 추출
                      </>
                    )}
                  </Button>
                </div>
              </TabsContent>

              <TabsContent value="manual">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm text-muted-foreground mb-1 block">날짜</label>
                    <Input
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      data-testid="input-date"
                    />
                  </div>
                  <div>
                    <label className="text-sm text-muted-foreground mb-1 block">구분</label>
                    <Select
                      value={flow}
                      onValueChange={(v) => {
                        setFlow(v as "income" | "expense");
                        setCategory(CATEGORY_OPTIONS[v as "income" | "expense"][0]);
                      }}
                    >
                      <SelectTrigger data-testid="select-flow">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {FLOW_OPTIONS.map((opt) => (
                          <SelectItem key={opt.value} value={opt.value}>
                            {opt.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-sm text-muted-foreground mb-1 block">분류</label>
                    <Select 
                      value={isCustomCategory ? "custom" : category} 
                      onValueChange={(value) => {
                        if (value === "custom") {
                          setIsCustomCategory(true);
                          setCustomCategory("");
                        } else {
                          setIsCustomCategory(false);
                          setCategory(value);
                        }
                      }}
                    >
                      <SelectTrigger data-testid="select-category">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {CATEGORY_OPTIONS[flow].map((cat) => (
                          <SelectItem key={cat} value={cat}>
                            {cat}
                          </SelectItem>
                        ))}
                        <SelectItem value="custom">+ 직접 입력</SelectItem>
                      </SelectContent>
                    </Select>
                    {isCustomCategory && (
                      <Input
                        placeholder="분류를 직접 입력하세요"
                        value={customCategory}
                        onChange={(e) => setCustomCategory(e.target.value)}
                        className="mt-2"
                        data-testid="input-custom-category"
                      />
                    )}
                  </div>
                  <div>
                    <label className="text-sm text-muted-foreground mb-1 block">금액</label>
                    <Input
                      type="number"
                      placeholder="금액"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      data-testid="input-amount"
                    />
                  </div>
                  {flow === "income" && (
                    <div className="sm:col-span-2">
                      <label className="text-sm text-muted-foreground mb-1 block">회원 (선택)</label>
                      <Select value={memberId} onValueChange={setMemberId}>
                        <SelectTrigger data-testid="select-member">
                          <SelectValue placeholder="회원 선택 (선택사항)" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">선택 안함</SelectItem>
                          {members.map((member) => (
                            <SelectItem key={member.id} value={member.id}>
                              {member.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                  <div className="sm:col-span-2">
                    <label className="text-sm text-muted-foreground mb-1 block">내용</label>
                    <Textarea
                      placeholder="예: 홍길동 1~6월 회비"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className="resize-none"
                      rows={2}
                      data-testid="input-description"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-sm text-muted-foreground mb-1 block">영수증 (선택)</label>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      ref={fileInputRef}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onload = (event) => {
                            setReceiptPreview(event.target?.result as string);
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                      data-testid="input-receipt-file"
                    />
                    {receiptPreview ? (
                      <div className="flex items-center gap-3 p-3 border rounded-lg">
                        <img 
                          src={receiptPreview} 
                          alt="영수증 미리보기" 
                          className="h-16 w-16 object-cover rounded"
                        />
                        <div className="flex-1">
                          <p className="text-sm font-medium">영수증 첨부됨</p>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setReceiptPreview(null)}
                          data-testid="button-remove-receipt"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ) : (
                      <Button 
                        variant="outline" 
                        className="w-full"
                        onClick={() => fileInputRef.current?.click()}
                        data-testid="button-upload-receipt"
                      >
                        <Camera className="h-4 w-4 mr-2" />
                        영수증 사진 첨부
                      </Button>
                    )}
                  </div>
                </div>
              </TabsContent>
            </Tabs>

            {(amount || description) && (
              <div className="mt-4 p-3 bg-muted/50 rounded-lg">
                <p className="text-sm font-medium mb-2">등록 내용 미리보기</p>
                <div className="flex flex-wrap gap-2 text-sm">
                  <Badge variant={flow === "income" ? "default" : "destructive"}>
                    {flow === "income" ? "수입" : "지출"}
                  </Badge>
                  <span>{date}</span>
                  <span>{isCustomCategory && customCategory.trim() ? customCategory.trim() : category}</span>
                  {amount && <span className="font-semibold">{formatCurrency(Number(amount))}</span>}
                </div>
                {description && <p className="text-sm text-muted-foreground mt-1">{description}</p>}
              </div>
            )}

            <Button
              onClick={handleSubmit}
              disabled={createPayment.isPending || !amount}
              className="w-full mt-4"
              data-testid="button-submit"
            >
              <Plus className="h-4 w-4 mr-2" />
              {createPayment.isPending ? "등록 중..." : "등록하기"}
            </Button>
          </CardContent>
        </Card>
        )}

        <Card>
          <CardContent className="p-4 sm:p-6">
            <div className="flex items-center justify-between gap-2 mb-4 flex-wrap">
              <h2 className="font-semibold">거래 내역</h2>
              <div className="flex items-center gap-2 flex-wrap">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="검색 (분류, 내용, 회원)"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9 w-40"
                    data-testid="input-search-payments"
                  />
                </div>
                <Select value={filterYear} onValueChange={setFilterYear}>
                  <SelectTrigger className="w-24" data-testid="select-filter-year">
                    <SelectValue placeholder="연도" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">전체</SelectItem>
                    <SelectItem value="2026">2026년</SelectItem>
                    <SelectItem value="2027">2027년</SelectItem>
                    <SelectItem value="2028">2028년</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={filterMonth} onValueChange={setFilterMonth}>
                  <SelectTrigger className="w-20" data-testid="select-filter-month">
                    <SelectValue placeholder="월" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">전체</SelectItem>
                    {Array.from({ length: 12 }, (_, i) => {
                      const m = String(i + 1).padStart(2, "0");
                      return <SelectItem key={m} value={m}>{i + 1}월</SelectItem>;
                    })}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {paymentsLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
            ) : filteredPayments.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Wallet className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>
                  {searchQuery || filterYear !== "all" || filterMonth !== "all"
                    ? "검색 결과가 없습니다"
                    : "등록된 거래 내역이 없습니다"}
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {sortedMonthKeys.map((monthKey) => {
                  const monthPayments = paymentsByMonth[monthKey];
                  const monthIncome = monthPayments.filter((p) => p.flow === "income").reduce((s, p) => s + p.amount, 0);
                  const monthExpense = monthPayments.filter((p) => p.flow === "expense").reduce((s, p) => s + p.amount, 0);

                  return (
                    <div key={monthKey}>
                      <div className="flex items-center justify-between mb-3 pb-2 border-b">
                        <h3 className="font-semibold text-sm">{formatMonthLabel(monthKey)}</h3>
                        <div className="flex items-center gap-3 text-xs">
                          <span className="text-primary">+{formatCurrency(monthIncome)}</span>
                          <span className="text-destructive">-{formatCurrency(monthExpense)}</span>
                        </div>
                      </div>
                      <div className="space-y-2">
                        {monthPayments.map((payment) => (
                          <div
                            key={payment.id}
                            className="flex items-center justify-between p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors cursor-pointer"
                            data-testid={`row-payment-${payment.id}`}
                            onClick={() => {
                              setViewingPayment(payment);
                              setViewDialogOpen(true);
                            }}
                          >
                            <div className="flex items-center gap-3 flex-1 min-w-0">
                              <div className={`p-2 rounded-full ${payment.flow === "income" ? "bg-primary/10" : "bg-destructive/10"}`}>
                                {payment.flow === "income" ? (
                                  <TrendingUp className="h-4 w-4 text-primary" />
                                ) : (
                                  <TrendingDown className="h-4 w-4 text-destructive" />
                                )}
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <Badge variant={payment.flow === "income" ? "default" : "destructive"} className="text-xs">
                                    {payment.flow === "income" ? "수입" : "지출"}
                                  </Badge>
                                  <span className="text-sm font-medium">{payment.category}</span>
                                </div>
                                <p className="text-xs text-muted-foreground truncate">
                                  {payment.date.substring(5)} {payment.memberId ? `| ${getMemberName(payment.memberId)}` : ""} {payment.description ? `| ${payment.description}` : ""}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                              <span className={`font-semibold ${payment.flow === "income" ? "text-primary" : "text-destructive"}`}>
                                {payment.flow === "income" ? "+" : "-"}{formatCurrency(payment.amount)}
                              </span>
                              {isAdmin && (
                                <>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8"
                                    onClick={() => handleEdit(payment)}
                                    data-testid={`button-edit-${payment.id}`}
                                  >
                                    <Pencil className="h-4 w-4" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8"
                                    onClick={() => handleDelete(payment.id)}
                                    data-testid={`button-delete-${payment.id}`}
                                  >
                                    <Trash2 className="h-4 w-4 text-destructive" />
                                  </Button>
                                </>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* 상세 정보 다이얼로그 */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>거래 내역 상세 정보</DialogTitle>
          </DialogHeader>
          {viewingPayment && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">날짜</p>
                  <p className="text-base font-semibold">{viewingPayment.date}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">구분</p>
                  <Badge variant={viewingPayment.flow === "income" ? "default" : "destructive"}>
                    {viewingPayment.flow === "income" ? "수입" : "지출"}
                  </Badge>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">분류</p>
                  <p className="text-base font-semibold">{viewingPayment.category}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">금액</p>
                  <p className={`text-lg font-bold ${viewingPayment.flow === "income" ? "text-primary" : "text-destructive"}`}>
                    {viewingPayment.flow === "income" ? "+" : "-"}{formatCurrency(viewingPayment.amount)}
                  </p>
                </div>
              </div>
              {viewingPayment.memberId && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">회원</p>
                  <p className="text-base">{getMemberName(viewingPayment.memberId)}</p>
                </div>
              )}
              {viewingPayment.description && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">내용</p>
                  <p className="text-base whitespace-pre-wrap">{viewingPayment.description}</p>
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">유형</p>
                  <p className="text-base">{viewingPayment.type || "-"}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">상태</p>
                  <Badge variant={viewingPayment.status === "paid" ? "secondary" : "outline"}>
                    {viewingPayment.status || "-"}
                  </Badge>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-4 border-t">
                <Button
                  variant="outline"
                  onClick={() => setViewDialogOpen(false)}
                >
                  닫기
                </Button>
                {isAdmin && (
                  <Button
                    onClick={() => {
                      setViewDialogOpen(false);
                      handleEdit(viewingPayment);
                    }}
                  >
                    <Pencil className="h-4 w-4 mr-2" />
                    수정
                  </Button>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* 수정 다이얼로그 */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>거래 내역 수정</DialogTitle>
          </DialogHeader>
          {editingPayment && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-muted-foreground mb-1 block">날짜</label>
                  <Input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground mb-1 block">구분</label>
                  <Select
                    value={flow}
                    onValueChange={(v) => {
                      setFlow(v as "income" | "expense");
                      setCategory(CATEGORY_OPTIONS[v as "income" | "expense"][0]);
                      setIsCustomCategory(false);
                      setCustomCategory("");
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {FLOW_OPTIONS.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm text-muted-foreground mb-1 block">분류</label>
                  <Select 
                    value={isCustomCategory ? "custom" : category} 
                    onValueChange={(value) => {
                      if (value === "custom") {
                        setIsCustomCategory(true);
                        setCustomCategory("");
                      } else {
                        setIsCustomCategory(false);
                        setCategory(value);
                      }
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CATEGORY_OPTIONS[flow].map((cat) => (
                        <SelectItem key={cat} value={cat}>
                          {cat}
                        </SelectItem>
                      ))}
                      <SelectItem value="custom">+ 직접 입력</SelectItem>
                    </SelectContent>
                  </Select>
                  {isCustomCategory && (
                    <Input
                      placeholder="분류를 직접 입력하세요"
                      value={customCategory}
                      onChange={(e) => setCustomCategory(e.target.value)}
                      className="mt-2"
                      data-testid="input-custom-category-edit"
                    />
                  )}
                </div>
                <div>
                  <label className="text-sm text-muted-foreground mb-1 block">금액</label>
                  <Input
                    type="number"
                    placeholder="금액"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                  />
                </div>
                {flow === "income" && (
                  <div className="sm:col-span-2">
                    <label className="text-sm text-muted-foreground mb-1 block">회원 (선택)</label>
                    <Select value={memberId} onValueChange={setMemberId}>
                      <SelectTrigger>
                        <SelectValue placeholder="회원 선택 (선택사항)" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">선택 안함</SelectItem>
                        {members.map((member) => (
                          <SelectItem key={member.id} value={member.id}>
                            {member.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
                <div className="sm:col-span-2">
                  <label className="text-sm text-muted-foreground mb-1 block">내용</label>
                  <Textarea
                    placeholder="예: 홍길동 1~6월 회비"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="resize-none"
                    rows={2}
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsEditDialogOpen(false);
                    setEditingPayment(null);
                    resetEditForm();
                  }}
                  className="flex-1"
                >
                  취소
                </Button>
                <Button
                  onClick={handleEditSubmit}
                  disabled={updatePayment.isPending || !amount}
                  className="flex-1"
                >
                  {updatePayment.isPending ? "수정 중..." : "수정하기"}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
