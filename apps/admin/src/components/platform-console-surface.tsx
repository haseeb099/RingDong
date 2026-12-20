"use client";

import Link from "next/link";
import { useDeferredValue, useState } from "react";
import { LayoutDashboard, RefreshCw } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

import type { PlatformAdminBusinessRow, PlatformAdminSnapshot } from "@lobbystack/domain";
import { currencyFractionDigits, currencyMinorUnitsPerMajor, normalizeIsoCurrency } from "@lobbystack/shared";
import { PlatformConsoleSkeleton } from "@/components/loading-skeletons";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { SearchInput } from "@/components/ui/search-input";
import { Surface } from "@/components/ui/surface";
import { Table, TableBody, TableCard, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { intlLocale } from "@/lib/locale";
import { requestJson } from "@/lib/request-json";

function formatUsdCents(cents: number, locale: string): string {
  return new Intl.NumberFormat(intlLocale(locale), {
    style: "currency",
    currency: "USD",
  }).format(cents / 100);
}

function formatMinorCurrency(minor: number, currency: string, locale: string): string {
  const iso = normalizeIsoCurrency(currency) ?? currency.trim().toUpperCase();
  const digits = currencyFractionDigits(iso);
  const scale = currencyMinorUnitsPerMajor(iso);
  try {
    return new Intl.NumberFormat(intlLocale(locale), {
      style: "currency",
      currency: iso,
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    }).format(minor / scale);
  } catch {
    return `${(minor / scale).toFixed(digits)} ${iso}`;
  }
}

function formatDateTime(iso: string | null, locale: string): string {
  if (!iso) return "-";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat(intlLocale(locale), {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function PlatformConsoleSurface() {
  const { t, i18n } = useTranslation("admin");
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search.trim());
  const [dialogTarget, setDialogTarget] = useState<{ business: PlatformAdminBusinessRow; suspend: boolean } | null>(null);
  const [reason, setReason] = useState("");

  const locale = i18n.language || "en";
  const numberFmt = new Intl.NumberFormat(intlLocale(locale));

  const metricTitles = [
    t("metrics.businesses"),
    t("metrics.subscriptions"),
    t("metrics.revenue30d"),
    t("metrics.voiceMinutes"),
  ];
  const tabLabels = [
    t("tabs.businesses"),
    t("tabs.users"),
    t("tabs.billing"),
    t("tabs.numbers"),
    t("tabs.reliability"),
    t("tabs.support"),
    t("tabs.audit"),
    t("tabs.system"),
  ];

  const snapshotQuery = useQuery({
    queryKey: ["platform-overview", deferredSearch],
    queryFn: () =>
      requestJson<PlatformAdminSnapshot>(
        deferredSearch
          ? `/api/platform/overview?q=${encodeURIComponent(deferredSearch)}`
          : "/api/platform/overview",
      ),
  });

  const suspensionMutation = useMutation({
    mutationFn: (input: { businessId: string; suspended: boolean; reason: string }) =>
      requestJson(`/api/platform/businesses/${encodeURIComponent(input.businessId)}/suspension`, {
        method: "POST",
        body: JSON.stringify({
          suspended: input.suspended,
          ...(input.reason.trim() ? { reason: input.reason.trim() } : {}),
        }),
      }),
    onSuccess: (_result, variables) => {
      toast.success(t(variables.suspended ? "toast.suspended" : "toast.reactivated"));
      setDialogTarget(null);
      setReason("");
      void queryClient.invalidateQueries({ queryKey: ["platform-overview"] });
    },
    onError: () => {
      toast.error(t("toast.failed"));
    },
  });

  const data = snapshotQuery.data;
  const buckets30dByCurrency = new Map(
    (data?.metrics.revenueByCurrency30d ?? []).map((b) => [b.currency.toUpperCase(), b]),
  );
  const totalBuckets = data?.metrics.revenueByCurrencyTotal ?? [];
  const consolidated30d = data?.metrics.consolidated30d;
  const consolidatedTotal = data?.metrics.consolidatedTotal;
  const consolidated30dNet = consolidated30d ? consolidated30d.netReportingMinor : Number(data?.metrics.revenue30dCents ?? 0);
  const consolidatedTotalNet = consolidatedTotal ? consolidatedTotal.netReportingMinor : Number(data?.metrics.totalNetRevenueCents ?? 0);

  return (
    <main className="mx-auto flex min-h-svh w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
      <PageHeader
        title={t("title")}
        actions={
          <>
            <Button
              disabled={snapshotQuery.isFetching}
              onClick={() => void snapshotQuery.refetch()}
              variant="outline"
            >
              <RefreshCw />
              <span>{t("actions.refresh")}</span>
            </Button>
            <Button render={<Link href="/" />} variant="outline">
              <LayoutDashboard />
              <span>{t("actions.dashboard")}</span>
            </Button>
          </>
        }
      />

      {!data ? (
        <PlatformConsoleSkeleton metricTitles={metricTitles} tabLabels={tabLabels} />
      ) : (
        <div className="flex flex-col gap-6">
          <Surface className="grid sm:grid-cols-2 md:grid-cols-4">
            <div className="flex flex-col gap-2 border-b p-5 sm:border-r md:border-b-0">
              <span className="type-card-title">{t("metrics.businesses")}</span>
              <span className="type-metric">{numberFmt.format(data.metrics.totalBusinesses)}</span>
              <span className="type-body-muted">
                {t("metrics.businessesDetail", {
                  active: numberFmt.format(data.metrics.activeBusinesses),
                  suspended: numberFmt.format(data.metrics.suspendedBusinesses),
                  onboarding: numberFmt.format(data.metrics.onboardingBusinesses),
                })}
              </span>
            </div>
            <div className="flex flex-col gap-2 border-b p-5 md:border-r md:border-b-0">
              <span className="type-card-title">{t("metrics.subscriptions")}</span>
              <span className="type-metric">{numberFmt.format(data.metrics.activeSubscriptions)}</span>
              <span className="type-body-muted">
                {t("metrics.subscriptionsDetail", {
                  pastDue: numberFmt.format(data.metrics.pastDueSubscriptions),
                  users: numberFmt.format(data.metrics.verifiedUsers),
                })}
              </span>
            </div>
            <div className="flex flex-col gap-2 border-b p-5 sm:border-r sm:border-b-0">
              <span className="type-card-title">{t("metrics.revenue30d")}</span>
              <span className="type-metric">{formatUsdCents(consolidated30dNet, locale)}</span>
              <span className="type-body-muted">
                {t("metrics.revenueDetail", {
                  total: formatUsdCents(consolidatedTotalNet, locale),
                })}
              </span>
            </div>
            <div className="flex flex-col gap-2 p-5">
              <span className="type-card-title">{t("metrics.voiceMinutes")}</span>
              <span className="type-metric">{numberFmt.format(Math.round(Number(data.metrics.periodVoiceSeconds) / 60))}</span>
              <span className="type-body-muted">
                {t("metrics.usageDetail", {
                  chats: numberFmt.format(Number(data.metrics.periodChats)),
                  numbers: numberFmt.format(data.metrics.activePhoneNumbers),
                })}
              </span>
            </div>
          </Surface>

          <Tabs defaultValue="businesses">
            <TabsList>
              <TabsTrigger value="businesses">{t("tabs.businesses")}</TabsTrigger>
              <TabsTrigger value="users">{t("tabs.users")}</TabsTrigger>
              <TabsTrigger value="billing">{t("tabs.billing")}</TabsTrigger>
              <TabsTrigger value="numbers">{t("tabs.numbers")}</TabsTrigger>
              <TabsTrigger value="reliability">{t("tabs.reliability")}</TabsTrigger>
              <TabsTrigger value="support">{t("tabs.support")}</TabsTrigger>
              <TabsTrigger value="audit">{t("tabs.audit")}</TabsTrigger>
              <TabsTrigger value="system">{t("tabs.system")}</TabsTrigger>
            </TabsList>

            <TabsContent className="mt-4 flex flex-col gap-4" value="businesses">
              <div className="flex items-center justify-between gap-4">
                <SearchInput
                  aria-label={t("search.placeholder")}
                  groupClassName="w-full max-w-sm"
                  onValueChange={setSearch}
                  placeholder={t("search.placeholder")}
                  value={search}
                />
              </div>

              {data.businesses.length === 0 ? (
                <EmptyState title={t("empty.businesses")} />
              ) : (
                <TableCard>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>{t("columns.workspace")}</TableHead>
                        <TableHead>{t("columns.owner")}</TableHead>
                        <TableHead>{t("columns.plan")}</TableHead>
                        <TableHead>{t("columns.onboarding")}</TableHead>
                        <TableHead>{t("columns.usage")}</TableHead>
                        <TableHead>{t("columns.status")}</TableHead>
                        <TableHead className="text-end">{t("columns.action")}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {data.businesses.map((business) => {
                        const isSuspended = business.status === "suspended";
                        const minutes = Math.round(Number(business.periodVoiceSeconds) / 60);
                        return (
                          <TableRow key={business.id}>
                            <TableCell>
                              <div className="flex flex-col">
                                <span className="font-medium">{business.name}</span>
                                <span className="type-body-muted">{business.slug}</span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex flex-col gap-1">
                                <span>{business.ownerEmail ?? "-"}</span>
                                {business.ownerEmail ? (
                                  <Badge variant={business.ownerEmailVerified ? "secondary" : "outline"}>
                                    {t(business.ownerEmailVerified ? "status.verified" : "status.unverified")}
                                  </Badge>
                                ) : null}
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex flex-col gap-0.5">
                                <div className="flex items-center gap-1.5">
                                  <span className="font-medium">{business.plan}</span>
                                  {business.billingCurrency ? (
                                    <Badge variant="outline">{business.billingCurrency}</Badge>
                                  ) : null}
                                </div>
                                <span className="type-body-muted">{business.subscriptionState ?? "-"}</span>
                              </div>
                            </TableCell>
                            <TableCell>{business.onboardingStage}</TableCell>
                            <TableCell>
                              {numberFmt.format(minutes)} min / {numberFmt.format(Number(business.periodChats))}
                            </TableCell>
                            <TableCell>
                              <Badge variant={isSuspended ? "destructive" : "secondary"}>
                                {t(isSuspended ? "status.suspended" : "status.active")}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-end">
                              <Button
                                onClick={() => {
                                  setReason("");
                                  setDialogTarget({ business, suspend: !isSuspended });
                                }}
                                size="sm"
                                variant={isSuspended ? "outline" : "destructive"}
                              >
                                {t(isSuspended ? "actions.reactivate" : "actions.suspend")}
                              </Button>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </TableCard>
              )}
            </TabsContent>

            <TabsContent className="mt-4 flex flex-col gap-4" value="users">
              <div className="flex items-center justify-between gap-4">
                <SearchInput
                  aria-label={t("search.placeholder")}
                  groupClassName="w-full max-w-sm"
                  onValueChange={setSearch}
                  placeholder={t("search.placeholder")}
                  value={search}
                />
              </div>

              {data.users.length === 0 ? (
                <EmptyState title={t("empty.users")} />
              ) : (
                <TableCard>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>{t("columns.email")}</TableHead>
                        <TableHead>{t("columns.name")}</TableHead>
                        <TableHead>{t("columns.verified")}</TableHead>
                        <TableHead>{t("columns.role")}</TableHead>
                        <TableHead>{t("columns.workspaces")}</TableHead>
                        <TableHead>{t("columns.created")}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {data.users.map((user) => (
                        <TableRow key={user.id}>
                          <TableCell className="font-medium">{user.email}</TableCell>
                          <TableCell>{user.name ?? "-"}</TableCell>
                          <TableCell>
                            <Badge variant={user.emailVerified ? "secondary" : "outline"}>
                              {t(user.emailVerified ? "status.verified" : "status.unverified")}
                            </Badge>
                          </TableCell>
                          <TableCell>{user.platformRole}</TableCell>
                          <TableCell>{numberFmt.format(user.businessCount)}</TableCell>
                          <TableCell>{formatDateTime(user.createdAt, locale)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableCard>
              )}
            </TabsContent>

            <TabsContent className="mt-4 flex flex-col gap-6" value="billing">
              <section className="flex flex-col gap-3">
                <h2 className="type-section-title">{t("sections.revenueByCurrency")}</h2>
                {totalBuckets.length === 0 ? (
                  <EmptyState title={t("empty.revenueByCurrency")} />
                ) : (
                  <TableCard>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>{t("columns.currency")}</TableHead>
                          <TableHead className="text-right">{t("columns.net30d")}</TableHead>
                          <TableHead className="text-right">{t("columns.gross")}</TableHead>
                          <TableHead className="text-right">{t("columns.refunded")}</TableHead>
                          <TableHead className="text-right">{t("columns.tax")}</TableHead>
                          <TableHead className="text-right">{t("columns.netTotal")}</TableHead>
                          <TableHead className="text-right">{t("columns.orders")}</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {totalBuckets.map((bucket) => {
                          const code = bucket.currency.toUpperCase();
                          const recent = buckets30dByCurrency.get(code);
                          return (
                            <TableRow key={code}>
                              <TableCell className="font-mono font-medium">{code}</TableCell>
                              <TableCell className="text-right tabular-nums">
                                {formatMinorCurrency(recent?.netMinor ?? 0, code, locale)}
                              </TableCell>
                              <TableCell className="text-right tabular-nums">
                                {formatMinorCurrency(bucket.grossMinor, code, locale)}
                              </TableCell>
                              <TableCell className="text-right tabular-nums">
                                {formatMinorCurrency(bucket.refundedMinor, code, locale)}
                              </TableCell>
                              <TableCell className="text-right tabular-nums">
                                {formatMinorCurrency(bucket.taxMinor, code, locale)}
                              </TableCell>
                              <TableCell className="text-right font-medium tabular-nums">
                                {formatMinorCurrency(bucket.netMinor, code, locale)}
                              </TableCell>
                              <TableCell className="text-right tabular-nums">
                                {numberFmt.format(bucket.orderCount)}
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </TableCard>
                )}
              </section>

              {consolidatedTotal ? (
                <section className="flex flex-col gap-3">
                  <h2 className="type-section-title">{t("sections.consolidatedRevenue")}</h2>
                  <Surface className="flex flex-col gap-4 p-5">
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                      <div className="flex flex-col gap-1">
                        <span className="type-body-muted">{t("columns.net30d")}</span>
                        <span className="type-title tabular-nums">{formatUsdCents(consolidated30dNet, locale)}</span>
                      </div>
                      <div className="flex flex-col gap-1">
                        <span className="type-body-muted">{t("columns.gross")}</span>
                        <span className="type-title tabular-nums">{formatUsdCents(consolidatedTotal.grossReportingMinor, locale)}</span>
                      </div>
                      <div className="flex flex-col gap-1">
                        <span className="type-body-muted">{t("columns.refunded")}</span>
                        <span className="type-title tabular-nums">{formatUsdCents(consolidatedTotal.refundedReportingMinor, locale)}</span>
                      </div>
                      <div className="flex flex-col gap-1">
                        <span className="type-body-muted">{t("columns.netTotal")}</span>
                        <span className="type-title tabular-nums">{formatUsdCents(consolidatedTotal.netReportingMinor, locale)}</span>
                      </div>
                    </div>
                    <div className="flex flex-col gap-1 border-t pt-3 type-caption text-muted-foreground">
                      <span>
                        {t("fx.referenceNote", {
                          source: consolidatedTotal.source,
                          date: consolidatedTotal.effectiveDate,
                        })}
                      </span>
                      {consolidatedTotal.appliedRates.length > 0 ? (
                        <span className="font-mono">
                          {consolidatedTotal.appliedRates
                            .map((r) => `1 ${r.currency} = ${r.usdPerMajorUnit} USD`)
                            .join(" · ")}
                        </span>
                      ) : null}
                    </div>
                  </Surface>
                </section>
              ) : null}

              <section className="flex flex-col gap-3">
                <h2 className="type-section-title">{t("sections.failedPayments")}</h2>
                {data.failedPayments.length === 0 ? (
                  <EmptyState title={t("empty.failedPayments")} />
                ) : (
                  <TableCard>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>{t("columns.workspace")}</TableHead>
                          <TableHead>{t("columns.plan")}</TableHead>
                          <TableHead>{t("columns.status")}</TableHead>
                          <TableHead>{t("columns.occurred")}</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {data.failedPayments.map((row) => (
                          <TableRow key={row.businessId}>
                            <TableCell className="font-medium">{row.businessName}</TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1.5">
                                <span>{row.plan ?? "-"}</span>
                                {row.currency ? <Badge variant="outline">{row.currency}</Badge> : null}
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant="destructive">{row.subscriptionState ?? "-"}</Badge>
                            </TableCell>
                            <TableCell>{formatDateTime(row.updatedAt, locale)}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableCard>
                )}
              </section>

              <section className="flex flex-col gap-3">
                <h2 className="type-section-title">{t("sections.transactions")}</h2>
                {data.recentTransactions.length === 0 ? (
                  <EmptyState title={t("empty.transactions")} />
                ) : (
                  <TableCard>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>{t("columns.workspace")}</TableHead>
                          <TableHead>{t("columns.amount")}</TableHead>
                          <TableHead>{t("columns.status")}</TableHead>
                          <TableHead>{t("columns.occurred")}</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {data.recentTransactions.map((tx) => (
                          <TableRow key={tx.id}>
                            <TableCell className="font-medium">{tx.businessName}</TableCell>
                            <TableCell className="tabular-nums">
                              {formatMinorCurrency(tx.amountCents - tx.refundedAmountCents, tx.currency, locale)}
                            </TableCell>
                            <TableCell>
                              <Badge variant={tx.status === "paid" ? "secondary" : "outline"}>{tx.status}</Badge>
                            </TableCell>
                            <TableCell>{formatDateTime(tx.occurredAt, locale)}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableCard>
                )}
              </section>
            </TabsContent>

            <TabsContent className="mt-4 flex flex-col gap-4" value="numbers">
              {data.phoneNumbers.length === 0 ? (
                <EmptyState title={t("empty.numbers")} />
              ) : (
                <TableCard>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>{t("columns.number")}</TableHead>
                        <TableHead>{t("columns.workspace")}</TableHead>
                        <TableHead>{t("columns.carrier")}</TableHead>
                        <TableHead>{t("columns.status")}</TableHead>
                        <TableHead>{t("columns.webhook")}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {data.phoneNumbers.map((phone) => (
                        <TableRow key={phone.id}>
                          <TableCell className="font-mono">{phone.e164}</TableCell>
                          <TableCell>{phone.businessName}</TableCell>
                          <TableCell>{phone.carrier}</TableCell>
                          <TableCell>
                            <Badge variant={phone.status === "active" ? "secondary" : "outline"}>{phone.status}</Badge>
                          </TableCell>
                          <TableCell>{phone.voiceWebhookLastError ?? phone.voiceWebhookStatus ?? "-"}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableCard>
              )}
            </TabsContent>

            <TabsContent className="mt-4 flex flex-col gap-6" value="reliability">
              <section className="flex flex-col gap-3">
                <h2 className="type-section-title">{t("sections.webhooks")}</h2>
                {data.webhookIssues.length === 0 ? (
                  <EmptyState title={t("empty.webhooks")} />
                ) : (
                  <TableCard>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>{t("columns.provider")}</TableHead>
                          <TableHead>{t("columns.event")}</TableHead>
                          <TableHead>{t("columns.status")}</TableHead>
                          <TableHead>{t("columns.occurred")}</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {data.webhookIssues.map((ev) => (
                          <TableRow key={ev.id}>
                            <TableCell className="font-medium">{ev.provider}</TableCell>
                            <TableCell>{ev.eventType}</TableCell>
                            <TableCell>
                              <Badge variant="destructive">{ev.status}</Badge>
                            </TableCell>
                            <TableCell>{formatDateTime(ev.createdAt, locale)}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableCard>
                )}
              </section>

              <section className="flex flex-col gap-3">
                <h2 className="type-section-title">{t("sections.outbox")}</h2>
                {data.systemErrors.length === 0 ? (
                  <EmptyState title={t("empty.outbox")} />
                ) : (
                  <TableCard>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>{t("columns.topic")}</TableHead>
                          <TableHead>{t("columns.attempts")}</TableHead>
                          <TableHead>{t("columns.error")}</TableHead>
                          <TableHead>{t("columns.occurred")}</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {data.systemErrors.map((err) => (
                          <TableRow key={err.id}>
                            <TableCell className="font-medium">{err.topic}</TableCell>
                            <TableCell>{numberFmt.format(err.attempts)}</TableCell>
                            <TableCell className="max-w-md truncate">{err.lastError ?? "-"}</TableCell>
                            <TableCell>{formatDateTime(err.deadLetteredAt ?? err.createdAt, locale)}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableCard>
                )}
              </section>
            </TabsContent>

            <TabsContent className="mt-4 flex flex-col gap-4" value="support">
              {data.support.length === 0 ? (
                <EmptyState title={t("empty.support")} />
              ) : (
                <TableCard>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>{t("columns.email")}</TableHead>
                        <TableHead>{t("columns.workspace")}</TableHead>
                        <TableHead>{t("columns.message")}</TableHead>
                        <TableHead>{t("columns.status")}</TableHead>
                        <TableHead>{t("columns.occurred")}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {data.support.map((item) => (
                        <TableRow key={item.id}>
                          <TableCell>{item.userEmail ?? "-"}</TableCell>
                          <TableCell>{item.businessName ?? "-"}</TableCell>
                          <TableCell className="max-w-md truncate">{item.message}</TableCell>
                          <TableCell>
                            <Badge variant={item.emailError ? "destructive" : "secondary"}>
                              {item.emailStatus}
                            </Badge>
                          </TableCell>
                          <TableCell>{formatDateTime(item.submittedAt, locale)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableCard>
              )}
            </TabsContent>

            <TabsContent className="mt-4 flex flex-col gap-4" value="audit">
              {data.auditLogs.length === 0 ? (
                <EmptyState title={t("empty.audit")} />
              ) : (
                <TableCard>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>{t("columns.event")}</TableHead>
                        <TableHead>{t("columns.workspace")}</TableHead>
                        <TableHead>{t("columns.actor")}</TableHead>
                        <TableHead>{t("columns.entity")}</TableHead>
                        <TableHead>{t("columns.occurred")}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {data.auditLogs.map((entry) => (
                        <TableRow key={entry.id}>
                          <TableCell className="font-mono text-xs">{entry.eventType}</TableCell>
                          <TableCell>{entry.businessName}</TableCell>
                          <TableCell>{entry.actorEmail ?? "-"}</TableCell>
                          <TableCell>{entry.entityType}</TableCell>
                          <TableCell>{formatDateTime(entry.createdAt, locale)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableCard>
              )}
            </TabsContent>

            <TabsContent className="mt-4 flex flex-col gap-6" value="system">
              <section className="flex flex-col gap-3">
                <h2 className="type-section-title">{t("sections.providers")}</h2>
                <TableCard>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>{t("columns.provider")}</TableHead>
                        <TableHead>{t("columns.value")}</TableHead>
                        <TableHead>{t("columns.status")}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {data.runtime.providers.map((provider) => (
                        <TableRow key={provider.id}>
                          <TableCell className="font-medium uppercase">{provider.id}</TableCell>
                          <TableCell>{provider.detail}</TableCell>
                          <TableCell>
                            <Badge variant={provider.status === "ready" ? "secondary" : "outline"}>
                              {t(provider.status === "ready" ? "status.ready" : "status.unconfigured")}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableCard>
              </section>

              <section className="flex flex-col gap-3">
                <h2 className="type-section-title">{t("sections.config")}</h2>
                <TableCard>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>{t("columns.setting")}</TableHead>
                        <TableHead>{t("columns.value")}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      <TableRow>
                        <TableCell className="font-medium">{t("config.deploymentMode")}</TableCell>
                        <TableCell className="font-mono">{data.runtime.deploymentMode}</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell className="font-medium">{t("config.environment")}</TableCell>
                        <TableCell className="font-mono">{data.runtime.nodeEnv}</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell className="font-medium">{t("config.appBaseUrl")}</TableCell>
                        <TableCell className="font-mono">{data.runtime.appBaseUrl ?? "-"}</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell className="font-medium">{t("config.multiCurrency")}</TableCell>
                        <TableCell>{t(data.runtime.multiCurrencyCheckoutEnabled ? "status.enabled" : "status.disabled")}</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell className="font-medium">{t("config.enabledCurrencies")}</TableCell>
                        <TableCell className="font-mono">{(data.runtime.enabledBillingCurrencies ?? ["USD"]).join(", ")}</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell className="font-medium">{t("config.securityContact")}</TableCell>
                        <TableCell>{t(data.runtime.securityContactConfigured ? "status.ready" : "status.unconfigured")}</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell className="font-medium">{t("config.period")}</TableCell>
                        <TableCell className="font-mono">{data.periodKey}</TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </TableCard>
              </section>
            </TabsContent>
          </Tabs>
        </div>
      )}

      <Dialog
        onOpenChange={(open) => {
          if (!open) setDialogTarget(null);
        }}
        open={Boolean(dialogTarget)}
      >
        <DialogContent size="sm">
          <DialogHeader>
            <DialogTitle>
              {dialogTarget
                ? t(dialogTarget.suspend ? "dialog.suspendTitle" : "dialog.reactivateTitle", {
                    name: dialogTarget.business.name,
                  })
                : ""}
            </DialogTitle>
          </DialogHeader>
          <Field>
            <FieldLabel htmlFor="platform-suspension-reason">{t("dialog.reasonLabel")}</FieldLabel>
            <Input
              id="platform-suspension-reason"
              maxLength={280}
              onChange={(event) => setReason(event.target.value)}
              value={reason}
            />
          </Field>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>{t("actions.cancel")}</DialogClose>
            <Button
              disabled={!dialogTarget || suspensionMutation.isPending}
              onClick={() => {
                if (!dialogTarget) return;
                suspensionMutation.mutate({
                  businessId: dialogTarget.business.id,
                  suspended: dialogTarget.suspend,
                  reason,
                });
              }}
              variant={dialogTarget?.suspend ? "destructive" : "default"}
            >
              {t(dialogTarget?.suspend ? "actions.confirmSuspend" : "actions.confirmReactivate")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
}
