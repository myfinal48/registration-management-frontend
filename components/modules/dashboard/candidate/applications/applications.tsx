"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useMyApplications } from "@/hooks/useApplication";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Eye, MoreHorizontal } from "lucide-react";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { ErrorMessage } from "@/components/ui/error-message";
import { useMajors } from "@/hooks/useMajors";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatDate } from "@/lib/utils";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import Link from "next/link";
import { useSessions } from "@/hooks/useSessions";
import { useMyApplicationDetails } from "@/hooks/useApplication";
import type { Application, ApplicationDetailsDTO, StepRegistrationDTO, DocumentDTO } from "@/types/application";
import { DocumentType, StepStatus } from "@/types";

export function Applications() {
  const router = useRouter();
  const { data: applications, isLoading, error, refetch } = useMyApplications();
  const { data: majors = [] } = useMajors();
  const { getActiveSessions } = useSessions();
  const activeSessions = React.useMemo(() => getActiveSessions?.data ?? [], [getActiveSessions?.data]);
  const activeSessionIds = React.useMemo(() => {
    return new Set<number>(activeSessions.map((s: { id: number }) => s.id));
  }, [activeSessions]);

  const [search, setSearch] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);

  const filtered = React.useMemo(() => {
    if (!applications) return [];
    const s = search.trim().toLowerCase();
    if (!s) return applications;
    return applications.filter((a) => {
      const session = a.session?.name?.toLowerCase() || "";
      const major = a.primaryMajor?.name?.toLowerCase() || "";
      const status = a.applicationStatus?.toLowerCase() || "";
      return (
        String(a.id).includes(s) ||
        session.includes(s) ||
        major.includes(s) ||
        status.includes(s)
      );
    });
  }, [applications, search]);

  const majorMap = React.useMemo(() => {
    const map = new Map<number, string>();
    majors.forEach((m: { id?: number; name?: string }) => {
      if (m?.id && m?.name) map.set(m.id, m.name);
    });
    return map;
  }, [majors]);

  React.useEffect(() => {
    // Reset to first page when search changes
    setPage(1);
  }, [search]);

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const startIndex = (page - 1) * pageSize;
  const paged = filtered.slice(startIndex, startIndex + pageSize);

  const getStatusBadge = (status: string) => {
    const map: Record<string, string> = {
      SUBMITTED: "bg-blue-100 text-blue-800",
      IN_PROGRESS: "bg-yellow-100 text-yellow-800",
      APPROVED: "bg-green-100 text-green-800",
      REJECTED: "bg-red-100 text-red-800",
      PAID: "bg-purple-100 text-purple-800",
    };
    return map[status] || "bg-gray-100 text-gray-800";
  };

  // Row component to compute progress exactly like StepperRegistration
  const ApplicationRow: React.FC<{
    a: Application;
    majorMap: Map<number, string>;
    activeSessionIds: Set<number>;
  }> = ({ a, majorMap, activeSessionIds }) => {
    const { data: details } = useMyApplicationDetails(a.id);

    const percent = React.useMemo(() => {
      if (!details) return 0;

      const steps: StepRegistrationDTO[] = (details as ApplicationDetailsDTO).steps ?? [];
      const documents: DocumentDTO[] = (details as ApplicationDetailsDTO).documents ?? [];

      let p = 0;
      const stepWeight = 25;
      const inProgressWeight = 12.5;

      // Steps 1-3 use data presence + status weighting
      for (let i = 1; i <= 3; i++) {
        const step = steps.find((s) => s.stepNumber === i);
        if (!step) continue;
        const dataObj = step.dataObject as Record<string, unknown> | undefined;
        const hasData = !!(dataObj && Object.keys(dataObj).length > 0);
        if (!hasData) continue;
        if (step.status === StepStatus.VALIDATED) p += stepWeight;
        else if (step.status === StepStatus.IN_PROGRESS) p += inProgressWeight;
      }

      // Documents proportional progress (same as useStepperRegistration)
      const REQUIRED_DOCUMENTS = [
        DocumentType.CNI_RECTO,
        DocumentType.CNI_VERSO,
        DocumentType.BIRTH_CERTIFICATE,
        DocumentType.DIPLOME_BAC,
        DocumentType.PHOTO_IDENTITE,
      ];
      const uploadedTypes = new Set(documents.map((d) => d.documentType));
      const uploadedRequired = REQUIRED_DOCUMENTS.filter((t) => uploadedTypes.has(t)).length;
      if (REQUIRED_DOCUMENTS.length > 0) {
        p += (uploadedRequired / REQUIRED_DOCUMENTS.length) * stepWeight;
      }

      return Math.min(Math.round(p), 100);
    }, [details]);

    return (
      <TableRow key={a.id}>
        <TableCell className="font-medium">{a.id}</TableCell>
        <TableCell className="text-muted-foreground">{a.session?.name ?? (a.sessionId ? `Session ${a.sessionId}` : "—")}</TableCell>
        <TableCell className="text-muted-foreground">{a.primaryMajor?.name ?? (a.primaryMajorId ? (majorMap.get(a.primaryMajorId) ?? `#${a.primaryMajorId}`) : "—")}</TableCell>
        <TableCell className="text-muted-foreground">{a.secondaryMajor?.name ?? (a.secondaryMajorId ? (majorMap.get(a.secondaryMajorId) ?? `#${a.secondaryMajorId}`) : "—")}</TableCell>
        <TableCell>
          <Badge className={getStatusBadge(a.applicationStatus)}>
            {a.applicationStatus}
          </Badge>
        </TableCell>
        <TableCell className="text-muted-foreground">{a.submissionDate ? formatDate(a.submissionDate) : "—"}</TableCell>
        <TableCell>
          <div className="flex items-center gap-2">
            <Progress value={percent} className="w-24" />
            <span className="text-sm">{percent}%</span>
          </div>
        </TableCell>
        <TableCell>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Actions">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href={`/dashboard/applications/${a.id}`} className="flex items-center">
                  <Eye className="mr-2 h-4 w-4" /> Voir détails
                </Link>
              </DropdownMenuItem>
              {a.sessionId && activeSessionIds.has(a.sessionId) && !["SUBMITTED","APPROVED","PAID"].includes(a.applicationStatus) && (
                <DropdownMenuItem asChild>
                  <Link href={`/dashboard/registration`}>Continuer ma candidature</Link>
                </DropdownMenuItem>
              )}
              {a.applicationStatus === "APPROVED" && (
                <DropdownMenuItem asChild>
                  <Link href={`/payment/checkout?applicationId=${a.id}`}>Procéder au paiement</Link>
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </TableCell>
      </TableRow>
    );
  };

  if (isLoading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message="Impossible de charger vos candidatures." onRetry={refetch} />;
  if (!applications || applications.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Mes candidatures</CardTitle>
          <CardDescription>Aucune candidature trouvée</CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={() => router.push("/dashboard/registration")}>
            Créer une candidature
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Mes candidatures</CardTitle>
            <CardDescription>Suivez l&apos;état et la progression de vos candidatures</CardDescription>
          </div>
          <Input
            placeholder="Rechercher (ID, session, filière, statut)"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-sm"
          />
        </div>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Session</TableHead>
                <TableHead>Filière principale</TableHead>
                <TableHead>Filière secondaire</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead>Date de soumission</TableHead>
                <TableHead>Progression</TableHead>
                <TableHead className="w-24">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paged.map((a) => (
                <ApplicationRow key={a.id} a={a} majorMap={majorMap} activeSessionIds={activeSessionIds} />
              ))}
            </TableBody>
          </Table>
        </div>
        <div className="flex items-center justify-between mt-4">
          <div className="text-sm text-muted-foreground">
            Affichage {total === 0 ? 0 : startIndex + 1}-{Math.min(startIndex + pageSize, total)} sur {total}
          </div>
          <div className="flex items-center gap-2">
            <Select
              value={String(pageSize)}
              onValueChange={(val) => {
                setPageSize(Number(val));
                setPage(1);
              }}
            >
              <SelectTrigger className="w-32">
                <SelectValue placeholder="Taille de page" />
              </SelectTrigger>
              <SelectContent>
                {[5, 10, 20, 50].map((s) => (
                  <SelectItem key={s} value={String(s)}>{s} / page</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1}>
                Précédent
              </Button>
              <span className="text-sm">
                Page {page} / {totalPages}
              </span>
              <Button variant="outline" size="sm" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page >= totalPages}>
                Suivant
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
