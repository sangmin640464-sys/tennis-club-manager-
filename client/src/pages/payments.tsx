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
  Upload,
} from "lucide-react";
import { Link } from "wouter";
import type { Payment, Member, InsertPayment } from "@shared/schema";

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
  const { toast } = useToast();
  const [flow, setFlow] = useState<"income" | "expense">("income");
  const [category, setCategory] = useState("월회비");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [description, setDescription] = useState("");
  const [memberId, setMemberId] = useState("");
  const [paymentText, setPaymentText] = useState("");
  const [isParsingReceipt, setIsParsingReceipt] = useState(false);
  const [isParsingText, setIsParsingText] = useState(false);
  const [receiptPreview, setReceiptPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: payments = [], isLoading: paymentsLoading } = useQuery<Payment[]>({
    queryKey: ["/api/payments"],
  });

  const { data: members = [] } = useQuery<Member[]>({
    queryKey: ["/api/members"],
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
  };

  const applyParsedData = (parsed: ParsedTransaction) => {
    setDate(parsed.date);
    setAmount(String(parsed.amount));
    setFlow(parsed.flow);
    setCategory(parsed.category);
    setDescription(parsed.vendor ? `${parsed.vendor} - ${parsed.description}` : parsed.description);
    toast({ title: "AI가 정보를 추출했습니다. 확인 후 등록해주세요." });
  };

  const handleReceiptUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsParsingReceipt(true);
    
    try {
      const reader = new FileReader();
      reader.onload = async (event) => {
        const base64 = event.target?.result as string;
        setReceiptPreview(base64);

        try {
          const response = await apiRequest("POST", "/api/ai/parse-receipt", { image: base64 });
          const parsed = await response.json() as ParsedTransaction;
          applyParsedData(parsed);
        } catch (error) {
          toast({ title: "영수증 분석에 실패했습니다", variant: "destructive" });
        } finally {
          setIsParsingReceipt(false);
        }
      };
      reader.readAsDataURL(file);
    } catch (error) {
      setIsParsingReceipt(false);
      toast({ title: "파일 읽기에 실패했습니다", variant: "destructive" });
    }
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

    createPayment.mutate({
      memberId: memberId && memberId !== "none" ? memberId : null,
      amount: Number(amount),
      flow,
      category,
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

  const sortedPayments = useMemo(() => {
    return [...payments].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [payments]);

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
            <div className="w-9" />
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
        <Card>
          <CardContent className="p-4 sm:p-6">
            <div className="flex items-center gap-2 mb-4">
              <BarChart3 className="h-5 w-5 text-muted-foreground" />
              <h2 className="font-semibold">수입/지출 관리</h2>
            </div>

            <Tabs defaultValue="manual" className="w-full">
              <TabsList className="grid w-full grid-cols-3 mb-4">
                <TabsTrigger value="manual" data-testid="tab-manual">
                  <Plus className="h-4 w-4 mr-1" />
                  직접 입력
                </TabsTrigger>
                <TabsTrigger value="receipt" data-testid="tab-receipt">
                  <Camera className="h-4 w-4 mr-1" />
                  영수증
                </TabsTrigger>
                <TabsTrigger value="text" data-testid="tab-text">
                  <MessageSquare className="h-4 w-4 mr-1" />
                  결제 문자
                </TabsTrigger>
              </TabsList>

              <TabsContent value="receipt" className="space-y-4">
                <div className="border-2 border-dashed rounded-lg p-6 text-center">
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    ref={fileInputRef}
                    onChange={handleReceiptUpload}
                    data-testid="input-receipt-file"
                  />
                  {receiptPreview ? (
                    <div className="space-y-3">
                      <img 
                        src={receiptPreview} 
                        alt="영수증 미리보기" 
                        className="max-h-48 mx-auto rounded-lg"
                      />
                      {isParsingReceipt && (
                        <div className="flex items-center justify-center gap-2 text-primary">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span className="text-sm">AI가 영수증을 분석하고 있어요...</span>
                        </div>
                      )}
                      <Button
                        variant="outline"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isParsingReceipt}
                      >
                        다른 영수증 선택
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="flex justify-center">
                        <div className="p-4 rounded-full bg-primary/10">
                          <Camera className="h-8 w-8 text-primary" />
                        </div>
                      </div>
                      <div>
                        <p className="font-medium">영수증 사진을 업로드하세요</p>
                        <p className="text-sm text-muted-foreground">
                          AI가 날짜, 금액, 업체명을 자동으로 추출해요
                        </p>
                      </div>
                      <Button onClick={() => fileInputRef.current?.click()} data-testid="button-upload-receipt">
                        <Upload className="h-4 w-4 mr-2" />
                        사진 선택
                      </Button>
                    </div>
                  )}
                </div>
              </TabsContent>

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
                    <Select value={category} onValueChange={setCategory}>
                      <SelectTrigger data-testid="select-category">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {CATEGORY_OPTIONS[flow].map((cat) => (
                          <SelectItem key={cat} value={cat}>
                            {cat}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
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
                  <span>{category}</span>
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

        <Card>
          <CardContent className="p-4 sm:p-6">
            <h2 className="font-semibold mb-4">거래 내역</h2>

            {paymentsLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
            ) : sortedPayments.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Wallet className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>등록된 거래 내역이 없습니다</p>
              </div>
            ) : (
              <div className="space-y-2">
                {sortedPayments.map((payment) => (
                  <div
                    key={payment.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
                    data-testid={`row-payment-${payment.id}`}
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
                          {payment.date} {payment.memberId ? `| ${getMemberName(payment.memberId)}` : ""} {payment.description ? `| ${payment.description}` : ""}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`font-semibold ${payment.flow === "income" ? "text-primary" : "text-destructive"}`}>
                        {payment.flow === "income" ? "+" : "-"}{formatCurrency(payment.amount)}
                      </span>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => handleDelete(payment.id)}
                        data-testid={`button-delete-${payment.id}`}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
