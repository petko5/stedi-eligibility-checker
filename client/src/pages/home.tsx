import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import {
  eligibilityRequestSchema,
  type EligibilityRequest,
  type EligibilityResponse,
  type BenefitInfo,
  SERVICE_TYPE_CODE_MAP,
  BENEFIT_CODE_MAP,
} from "@shared/schema";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Search,
  ChevronDown,
  ChevronUp,
  Shield,
  User,
  Building2,
  Calendar,
  Activity,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Loader2,
  Code2,
  LayoutDashboard,
  Heart,
  DollarSign,
  Percent,
  Settings2,
  FlaskConical,
} from "lucide-react";

interface MockPreset {
  label: string;
  payer: string;
  firstName: string;
  lastName: string;
  memberId: string;
  dateOfBirth: string;
  tradingPartnerServiceId: string;
}

const MOCK_PRESETS: MockPreset[] = [
  { label: "Aetna - Subscriber", payer: "Aetna", firstName: "Jane", lastName: "Doe", memberId: "AETNA12345", dateOfBirth: "20040404", tradingPartnerServiceId: "60054" },
  { label: "Ambetter - Subscriber", payer: "Ambetter", firstName: "John", lastName: "Doe", memberId: "AMBETTER123", dateOfBirth: "19940404", tradingPartnerServiceId: "68069" },
  { label: "Cigna - Mock 1", payer: "Cigna", firstName: "James", lastName: "Jones", memberId: "23456789100", dateOfBirth: "19910202", tradingPartnerServiceId: "62308" },
  { label: "Cigna - Mock 2", payer: "Cigna", firstName: "Rolando", lastName: "Arrojo", memberId: "5643296", dateOfBirth: "19710102", tradingPartnerServiceId: "62308" },
  { label: "Cigna - Mock 3", payer: "Cigna", firstName: "Rod", lastName: "Beck", memberId: "R5TJR4HR4H", dateOfBirth: "19720203", tradingPartnerServiceId: "62308" },
  { label: "Cigna - Mock 4", payer: "Cigna", firstName: "David", lastName: "Cone", memberId: "5642296", dateOfBirth: "19730304", tradingPartnerServiceId: "62308" },
  { label: "Cigna - Mock 5", payer: "Cigna", firstName: "Frank", lastName: "Castillo", memberId: "FTRJRG3254", dateOfBirth: "19750405", tradingPartnerServiceId: "62308" },
  { label: "Cigna - Mock 6", payer: "Cigna", firstName: "Casey", lastName: "Fossum", memberId: "5641296", dateOfBirth: "19760506", tradingPartnerServiceId: "62308" },
  { label: "Cigna - Mock 7", payer: "Cigna", firstName: "Rich", lastName: "Garces", memberId: "DHW5445", dateOfBirth: "19770607", tradingPartnerServiceId: "62308" },
  { label: "Humana - Subscriber", payer: "Humana", firstName: "Jane", lastName: "Doe", memberId: "HUMANA123", dateOfBirth: "19750505", tradingPartnerServiceId: "61101" },
  { label: "Kaiser Permanente - Subscriber", payer: "Kaiser", firstName: "Jane", lastName: "Doe", memberId: "KAISER123456", dateOfBirth: "20020202", tradingPartnerServiceId: "KSRCN" },
  { label: "CMS (Medicare) - Subscriber", payer: "CMS", firstName: "Jane", lastName: "Doe", memberId: "CMS12345678", dateOfBirth: "19550505", tradingPartnerServiceId: "CMS" },
  { label: "UHC - Active Coverage", payer: "UHC", firstName: "Jane", lastName: "Doe", memberId: "UHC123456", dateOfBirth: "19710101", tradingPartnerServiceId: "87726" },
  { label: "UHC - Inactive Coverage", payer: "UHC", firstName: "Jane", lastName: "Doe", memberId: "UHCINACTIVE", dateOfBirth: "19710101", tradingPartnerServiceId: "87726" },
];

const COMMON_SERVICE_TYPES = [
  { value: "MH", label: "Mental Health" },
  { value: "30", label: "Health Benefit Plan Coverage" },
  { value: "1", label: "Medical Care" },
  { value: "2", label: "Surgical" },
  { value: "4", label: "Diagnostic X-Ray" },
  { value: "5", label: "Diagnostic Lab" },
  { value: "33", label: "Chiropractic" },
  { value: "47", label: "Hospital" },
  { value: "86", label: "Emergency Services" },
  { value: "88", label: "Pharmacy" },
  { value: "UC", label: "Urgent Care" },
  { value: "AL", label: "Vision (Optometry)" },
  { value: "35", label: "Dental Care" },
  { value: "A4", label: "Psychiatric" },
  { value: "A6", label: "Psychotherapy" },
];

function getStatusColor(statusCode?: string) {
  if (!statusCode) return "secondary";
  if (statusCode === "1") return "default";
  if (statusCode === "6") return "destructive";
  return "secondary";
}

function getStatusIcon(statusCode?: string) {
  if (statusCode === "1") return <CheckCircle2 className="w-4 h-4" />;
  if (statusCode === "6") return <XCircle className="w-4 h-4" />;
  return <AlertCircle className="w-4 h-4" />;
}

function formatDate(dateStr?: string) {
  if (!dateStr || dateStr.length !== 8) return dateStr || "N/A";
  return `${dateStr.slice(4, 6)}/${dateStr.slice(6, 8)}/${dateStr.slice(0, 4)}`;
}

function formatCurrency(amount?: string) {
  if (!amount) return null;
  const num = parseFloat(amount);
  return `$${num.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function formatPercent(percent?: string) {
  if (!percent) return null;
  const num = parseFloat(percent) * 100;
  return `${num.toFixed(0)}%`;
}

function resolveServiceTypeCodes(codes?: string[]) {
  if (!codes || codes.length === 0) return "N/A";
  return codes
    .map((c) => SERVICE_TYPE_CODE_MAP[c] || c)
    .join(", ");
}

function BenefitRow({ benefit }: { benefit: BenefitInfo }) {
  const codeName = benefit.code ? (BENEFIT_CODE_MAP[benefit.code] || benefit.code) : "N/A";
  const hasAmount = benefit.benefitAmount !== undefined && benefit.benefitAmount !== null;
  const hasPercent = benefit.benefitPercent !== undefined && benefit.benefitPercent !== null;

  return (
    <TableRow data-testid={`benefit-row-${benefit.code}`}>
      <TableCell className="font-medium">
        <div className="flex flex-col gap-1">
          <span data-testid={`benefit-code-${benefit.code}`}>{codeName}</span>
          {benefit.code && (
            <span className="text-xs text-muted-foreground">Code: {benefit.code}</span>
          )}
        </div>
      </TableCell>
      <TableCell>
        {benefit.coverageLevelCode ? (
          <Badge variant="outline" data-testid={`benefit-coverage-${benefit.code}`}>
            {benefit.coverageLevel || benefit.coverageLevelCode}
          </Badge>
        ) : (
          <span className="text-muted-foreground text-sm">--</span>
        )}
      </TableCell>
      <TableCell className="max-w-[200px]">
        <div className="flex flex-wrap gap-1" data-testid={`benefit-services-${benefit.code}`}>
          {benefit.serviceTypeCodes && benefit.serviceTypeCodes.length > 0 ? (
            benefit.serviceTypeCodes.map((stc) => (
              <Badge key={stc} variant="secondary" className="text-xs">
                {SERVICE_TYPE_CODE_MAP[stc] || stc}
              </Badge>
            ))
          ) : (
            <span className="text-muted-foreground text-sm">--</span>
          )}
        </div>
      </TableCell>
      <TableCell>
        <div className="flex flex-col gap-1" data-testid={`benefit-value-${benefit.code}`}>
          {hasAmount && (
            <div className="flex items-center gap-1">
              <DollarSign className="w-3 h-3 text-muted-foreground" />
              <span className="font-mono text-sm">{formatCurrency(benefit.benefitAmount)}</span>
            </div>
          )}
          {hasPercent && (
            <div className="flex items-center gap-1">
              <Percent className="w-3 h-3 text-muted-foreground" />
              <span className="font-mono text-sm">{formatPercent(benefit.benefitPercent)}</span>
            </div>
          )}
          {!hasAmount && !hasPercent && (
            <span className="text-muted-foreground text-sm">--</span>
          )}
        </div>
      </TableCell>
      <TableCell>
        {benefit.inPlanNetworkIndicator ? (
          <Badge
            variant={benefit.inPlanNetworkIndicatorCode === "Y" ? "default" : benefit.inPlanNetworkIndicatorCode === "N" ? "destructive" : "secondary"}
          >
            {benefit.inPlanNetworkIndicator}
          </Badge>
        ) : (
          <span className="text-muted-foreground text-sm">--</span>
        )}
      </TableCell>
    </TableRow>
  );
}

function ResponseDashboard({ response }: { response: EligibilityResponse }) {
  const [networkFilter, setNetworkFilter] = useState<string>("all");

  const filteredBenefits = (response.benefitsInformation || []).filter((b) => {
    if (networkFilter === "all") return true;
    if (networkFilter === "in") return b.inPlanNetworkIndicatorCode === "Y";
    if (networkFilter === "out") return b.inPlanNetworkIndicatorCode === "N";
    return true;
  });

  return (
    <div className="space-y-6" data-testid="response-dashboard">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {response.subscriber && (
          <Card data-testid="card-subscriber">
            <CardHeader className="flex flex-row items-center gap-2 pb-2">
              <User className="w-4 h-4 text-muted-foreground" />
              <h3 className="text-sm font-semibold">Subscriber</h3>
            </CardHeader>
            <CardContent className="space-y-1">
              <p className="font-medium" data-testid="text-subscriber-name">
                {response.subscriber.firstName} {response.subscriber.middleName ? response.subscriber.middleName + " " : ""}{response.subscriber.lastName}
              </p>
              <p className="text-sm text-muted-foreground">
                Member ID: {response.subscriber.memberId || "N/A"}
              </p>
              <p className="text-sm text-muted-foreground">
                DOB: {formatDate(response.subscriber.dateOfBirth)}
              </p>
              {response.subscriber.gender && (
                <p className="text-sm text-muted-foreground">
                  Gender: {response.subscriber.gender === "F" ? "Female" : response.subscriber.gender === "M" ? "Male" : response.subscriber.gender}
                </p>
              )}
              {response.subscriber.address && (
                <p className="text-sm text-muted-foreground">
                  {response.subscriber.address.address1}, {response.subscriber.address.city}, {response.subscriber.address.state} {response.subscriber.address.postalCode}
                </p>
              )}
            </CardContent>
          </Card>
        )}

        {response.payer && (
          <Card data-testid="card-payer">
            <CardHeader className="flex flex-row items-center gap-2 pb-2">
              <Building2 className="w-4 h-4 text-muted-foreground" />
              <h3 className="text-sm font-semibold">Payer</h3>
            </CardHeader>
            <CardContent className="space-y-1">
              <p className="font-medium" data-testid="text-payer-name">{response.payer.name || "N/A"}</p>
              <p className="text-sm text-muted-foreground">
                Type: {response.payer.entityType || "N/A"}
              </p>
              {response.payer.federalTaxpayersIdNumber && (
                <p className="text-sm text-muted-foreground">
                  Tax ID: {response.payer.federalTaxpayersIdNumber}
                </p>
              )}
            </CardContent>
          </Card>
        )}

        {response.planDateInformation && (
          <Card data-testid="card-plan-dates">
            <CardHeader className="flex flex-row items-center gap-2 pb-2">
              <Calendar className="w-4 h-4 text-muted-foreground" />
              <h3 className="text-sm font-semibold">Plan Dates</h3>
            </CardHeader>
            <CardContent className="space-y-1">
              {response.planDateInformation.eligibilityBegin && (
                <p className="text-sm text-muted-foreground">
                  Eligibility Begin: <span className="font-medium text-foreground">{formatDate(response.planDateInformation.eligibilityBegin)}</span>
                </p>
              )}
              {response.planDateInformation.planBegin && (
                <p className="text-sm text-muted-foreground">
                  Plan Begin: <span className="font-medium text-foreground">{formatDate(response.planDateInformation.planBegin)}</span>
                </p>
              )}
              {response.planDateInformation.planEnd && (
                <p className="text-sm text-muted-foreground">
                  Plan End: <span className="font-medium text-foreground">{formatDate(response.planDateInformation.planEnd)}</span>
                </p>
              )}
            </CardContent>
          </Card>
        )}
      </div>

      {response.planStatus && response.planStatus.length > 0 && (
        <Card data-testid="card-plan-status">
          <CardHeader className="flex flex-row items-center gap-2 pb-2">
            <Shield className="w-4 h-4 text-muted-foreground" />
            <h3 className="text-sm font-semibold">Plan Status</h3>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {response.planStatus.map((ps, i) => (
                <div key={i} className="flex items-center gap-2 rounded-md border p-2">
                  {getStatusIcon(ps.statusCode)}
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge variant={getStatusColor(ps.statusCode) as any} data-testid={`status-badge-${i}`}>
                        {ps.status || "Unknown"}
                      </Badge>
                      {ps.planDetails && (
                        <span className="text-xs text-muted-foreground">{ps.planDetails}</span>
                      )}
                    </div>
                    {ps.serviceTypeCodes && ps.serviceTypeCodes.length > 0 && (
                      <p className="text-xs text-muted-foreground mt-1">
                        {resolveServiceTypeCodes(ps.serviceTypeCodes)}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {response.planInformation && (
        <Card data-testid="card-plan-info">
          <CardHeader className="flex flex-row items-center gap-2 pb-2">
            <Activity className="w-4 h-4 text-muted-foreground" />
            <h3 className="text-sm font-semibold">Plan Information</h3>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-4">
              {response.planInformation.groupDescription && (
                <div>
                  <p className="text-xs text-muted-foreground">Group</p>
                  <p className="text-sm font-medium">{response.planInformation.groupDescription}</p>
                </div>
              )}
              {response.planInformation.groupNumber && (
                <div>
                  <p className="text-xs text-muted-foreground">Group #</p>
                  <p className="text-sm font-medium font-mono">{response.planInformation.groupNumber}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {(response.benefitsInformation || []).length > 0 && (
        <Card data-testid="card-benefits">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2 flex-wrap">
            <div className="flex items-center gap-2">
              <Heart className="w-4 h-4 text-muted-foreground" />
              <h3 className="text-sm font-semibold">Benefits Information</h3>
              <Badge variant="secondary">{filteredBenefits.length} items</Badge>
            </div>
            <Select value={networkFilter} onValueChange={setNetworkFilter}>
              <SelectTrigger className="w-[180px]" data-testid="select-network-filter">
                <SelectValue placeholder="Filter by network" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all" data-testid="option-network-all">All Networks</SelectItem>
                <SelectItem value="in" data-testid="option-network-in">In-Network Only</SelectItem>
                <SelectItem value="out" data-testid="option-network-out">Out-of-Network Only</SelectItem>
              </SelectContent>
            </Select>
          </CardHeader>
          <CardContent>
            <ScrollArea className="w-full">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="min-w-[140px]">Benefit Type</TableHead>
                    <TableHead className="min-w-[100px]">Coverage Level</TableHead>
                    <TableHead className="min-w-[200px]">Service Types</TableHead>
                    <TableHead className="min-w-[120px]">Amount / Percent</TableHead>
                    <TableHead className="min-w-[100px]">Network</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredBenefits.length > 0 ? (
                    filteredBenefits.map((benefit, i) => (
                      <BenefitRow key={i} benefit={benefit} />
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8 text-muted-foreground" data-testid="text-no-benefits-filtered">
                        No benefits match the selected filter.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </ScrollArea>
          </CardContent>
        </Card>
      )}

      {response.errors && response.errors.length > 0 && (
        <Card data-testid="card-errors">
          <CardHeader className="flex flex-row items-center gap-2 pb-2">
            <AlertCircle className="w-4 h-4 text-destructive" />
            <h3 className="text-sm font-semibold text-destructive">Errors</h3>
          </CardHeader>
          <CardContent>
            <pre className="text-sm bg-muted p-3 rounded-md overflow-auto font-mono">
              {JSON.stringify(response.errors, null, 2)}
            </pre>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default function Home() {
  const [response, setResponse] = useState<EligibilityResponse | null>(null);
  const [showCodeView, setShowCodeView] = useState(true);
  const [advancedOpen, setAdvancedOpen] = useState(false);

  const form = useForm<EligibilityRequest>({
    resolver: zodResolver(eligibilityRequestSchema),
    defaultValues: {
      memberId: "",
      dateOfBirth: "",
      firstName: "",
      lastName: "",
      npi: "1999999984",
      organizationName: "ACME Health Services",
      serviceTypeCodes: ["30"],
      tradingPartnerServiceId: "60054",
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: EligibilityRequest) => {
      const res = await apiRequest("POST", "/api/eligibility", data);
      return res.json();
    },
    onSuccess: (data) => {
      setResponse(data);
    },
  });

  const onSubmit = (data: EligibilityRequest) => {
    mutation.mutate(data);
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-9 h-9 rounded-md bg-primary">
              <Shield className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-lg font-semibold leading-tight">Eligibility Checker</h1>
              <p className="text-xs text-muted-foreground">STEDI Healthcare API</p>
            </div>
          </div>
          {response && (
            <div className="flex items-center gap-3">
              <Label htmlFor="code-toggle" className="text-sm text-muted-foreground cursor-pointer flex items-center gap-2">
                {showCodeView ? <Code2 className="w-4 h-4" /> : <LayoutDashboard className="w-4 h-4" />}
                {showCodeView ? "Code View" : "Dashboard"}
              </Label>
              <Switch
                id="code-toggle"
                checked={showCodeView}
                onCheckedChange={setShowCodeView}
                data-testid="switch-code-toggle"
              />
            </div>
          )}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4">
            <div className="sticky top-[73px]">
              <Card data-testid="card-request-form">
                <CardHeader className="pb-4">
                  <div className="flex items-center gap-2">
                    <Search className="w-4 h-4 text-muted-foreground" />
                    <h2 className="text-sm font-semibold">Check Eligibility</h2>
                  </div>
                </CardHeader>
                <CardContent>
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                      <div>
                        <Label className="text-xs text-muted-foreground mb-1.5 flex items-center gap-1.5">
                          <FlaskConical className="w-3.5 h-3.5" />
                          Test Presets
                        </Label>
                        <Select
                          onValueChange={(val) => {
                            const preset = MOCK_PRESETS[parseInt(val)];
                            if (preset) {
                              form.setValue("firstName", preset.firstName);
                              form.setValue("lastName", preset.lastName);
                              form.setValue("memberId", preset.memberId);
                              form.setValue("dateOfBirth", preset.dateOfBirth);
                              form.setValue("tradingPartnerServiceId", preset.tradingPartnerServiceId);
                              form.setValue("serviceTypeCodes", ["30"]);
                            }
                          }}
                        >
                          <SelectTrigger data-testid="select-preset">
                            <SelectValue placeholder="Load test data..." />
                          </SelectTrigger>
                          <SelectContent>
                            {MOCK_PRESETS.map((preset, i) => (
                              <SelectItem key={i} value={String(i)} data-testid={`option-preset-${i}`}>
                                {preset.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <Separator />

                      <FormField
                        control={form.control}
                        name="firstName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>First Name</FormLabel>
                            <FormControl>
                              <Input placeholder="Jane" {...field} data-testid="input-first-name" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="lastName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Last Name</FormLabel>
                            <FormControl>
                              <Input placeholder="Doe" {...field} data-testid="input-last-name" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="memberId"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Member ID</FormLabel>
                            <FormControl>
                              <Input placeholder="123456789" {...field} data-testid="input-member-id" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="dateOfBirth"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Date of Birth</FormLabel>
                            <FormControl>
                              <Input placeholder="YYYYMMDD (e.g. 19000101)" {...field} data-testid="input-dob" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <Collapsible open={advancedOpen} onOpenChange={setAdvancedOpen}>
                        <CollapsibleTrigger asChild>
                          <Button variant="ghost" size="sm" className="w-full justify-between" type="button" data-testid="button-advanced-toggle">
                            <span className="flex items-center gap-2">
                              <Settings2 className="w-4 h-4" />
                              Provider Settings
                            </span>
                            {advancedOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                          </Button>
                        </CollapsibleTrigger>
                        <CollapsibleContent className="space-y-4 pt-3">
                          <FormField
                            control={form.control}
                            name="npi"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>NPI</FormLabel>
                                <FormControl>
                                  <Input {...field} data-testid="input-npi" />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name="organizationName"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Organization Name</FormLabel>
                                <FormControl>
                                  <Input {...field} data-testid="input-org-name" />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name="tradingPartnerServiceId"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Trading Partner Service ID</FormLabel>
                                <FormControl>
                                  <Input {...field} data-testid="input-trading-partner" />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name="serviceTypeCodes"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Service Type</FormLabel>
                                <Select
                                  value={field.value?.[0] || "MH"}
                                  onValueChange={(val) => field.onChange([val])}
                                >
                                  <FormControl>
                                    <SelectTrigger data-testid="select-service-type">
                                      <SelectValue placeholder="Select service type" />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    {COMMON_SERVICE_TYPES.map((st) => (
                                      <SelectItem key={st.value} value={st.value} data-testid={`option-service-type-${st.value}`}>
                                        {st.label} ({st.value})
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </CollapsibleContent>
                      </Collapsible>

                      <Separator />

                      <Button
                        type="submit"
                        className="w-full"
                        disabled={mutation.isPending}
                        data-testid="button-submit"
                      >
                        {mutation.isPending ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Checking...
                          </>
                        ) : (
                          <>
                            <Search className="w-4 h-4 mr-2" />
                            Check Eligibility
                          </>
                        )}
                      </Button>

                      {mutation.isError && (
                        <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive" data-testid="text-error">
                          <div className="flex items-center gap-2">
                            <AlertCircle className="w-4 h-4 flex-shrink-0" />
                            <span>{mutation.error?.message || "An error occurred"}</span>
                          </div>
                        </div>
                      )}
                    </form>
                  </Form>
                </CardContent>
              </Card>
            </div>
          </div>

          <div className="lg:col-span-8">
            {!response && !mutation.isPending && (
              <div className="flex flex-col items-center justify-center py-20 text-center" data-testid="empty-state">
                <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                  <Shield className="w-8 h-8 text-muted-foreground" />
                </div>
                <h2 className="text-lg font-semibold mb-1">No Results Yet</h2>
                <p className="text-sm text-muted-foreground max-w-sm">
                  Fill in the patient information on the left and click "Check Eligibility" to see coverage details.
                </p>
              </div>
            )}

            {mutation.isPending && (
              <div className="flex flex-col items-center justify-center py-20 text-center" data-testid="loading-state">
                <Loader2 className="w-10 h-10 animate-spin text-primary mb-4" />
                <h2 className="text-lg font-semibold mb-1">Checking Eligibility</h2>
                <p className="text-sm text-muted-foreground">
                  Sending request to STEDI Healthcare API...
                </p>
              </div>
            )}

            {response && !mutation.isPending && (
              <div className="space-y-4">
                {showCodeView ? (
                  <Card data-testid="card-code-view">
                    <CardHeader className="flex flex-row items-center gap-2 pb-2">
                      <Code2 className="w-4 h-4 text-muted-foreground" />
                      <h3 className="text-sm font-semibold">JSON Response</h3>
                    </CardHeader>
                    <CardContent>
                      <ScrollArea className="h-[600px] w-full">
                        <pre className="text-xs font-mono bg-muted p-4 rounded-md overflow-auto whitespace-pre-wrap break-all" data-testid="text-json-response">
                          {JSON.stringify(response, null, 2)}
                        </pre>
                      </ScrollArea>
                    </CardContent>
                  </Card>
                ) : (
                  <ResponseDashboard response={response} />
                )}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
