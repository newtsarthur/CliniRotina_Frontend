import { useState, useEffect, useCallback, useMemo } from "react";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Loader2, AlertTriangle, Zap, Clock, Cpu, Database, AlertCircle, CheckCircle, Pill, ChevronRight } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { AppLayout } from "@/components/AppLayout";
import { SeletorIdoso, useIdososVinculados } from "@/components/SeletorIdoso";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  getMedicamentos,
  createMedicamento,
  updateMedicamento,
  deleteMedicamento,
  getUsuario,
  mensagemErro,
  type Medicamento,
  getBenchmarkParalelo,
  getDashboardConcorrente,
  type BenchmarkParaleloResult,
  type DashboardConcorrenteResult,
} from "@/services/api";

const medicamentoSchema = z.object({
  nome_remedio: z.string().trim().min(1, "Nome do remédio é obrigatório").max(100),
  dosagem: z.string().trim().min(1, "Dosagem é obrigatória").max(50),
  instrucoes_uso: z.string().optional(),
  id_idoso: z.string().optional(),
});

type MedicamentoFormValues = z.infer<typeof medicamentoSchema>;

const VAZIO: MedicamentoFormValues = { nome_remedio: "", dosagem: "", instrucoes_uso: "", id_idoso: undefined };

function KPICard({ label, value, highlight = false, children }: { label: string; value: string; highlight?: boolean; children?: React.ReactNode }) {
  return (
    <div className={`rounded-2xl p-4 ${highlight ? "bg-success-bg text-success-text" : "bg-card border border-border"}`}>
      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">{label}</p>
      <p className="text-2xl font-bold text-navy">{value}</p>
      {children && <div className="mt-2">{children}</div>}
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="bg-card border border-border rounded-2xl p-5 animate-pulse-slow space-y-3">
      <div className="flex gap-3">
        <div className="h-12 w-12 rounded-xl bg-muted" />
        <div className="flex-1 space-y-2">
          <div className="h-5 w-3/4 rounded bg-muted" />
          <div className="h-4 w-1/2 rounded bg-muted" />
        </div>
      </div>
      <div className="h-4 w-full rounded bg-muted" />
      <div className="h-8 w-24 rounded-xl bg-muted" />
    </div>
  );
}

function MedicamentoCard({
  medicamento,
  nomeIdoso,
  isCuidador,
  onEdit,
  onDelete,
  index,
}: {
  medicamento: Medicamento;
  nomeIdoso: Record<string, string>;
  isCuidador: boolean;
  onEdit: (m: Medicamento) => void;
  onDelete: (id: string) => void;
  index: number;
}) {
  return (
    <div
      className="bg-card border border-border rounded-2xl p-5 hover:shadow-md transition-shadow animate-slide-in-right"
      style={{ animationDelay: `${Math.min(index * 50, 300)}ms` }}
    >
      <div className="flex gap-3 mb-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-secondary flex-shrink-0">
          <Pill className="h-6 w-6 text-primary" aria-hidden="true" />
        </div>
        <div className="flex-1 min-w-0">
          {isCuidador && nomeIdoso[medicamento.id_idoso] && (
            <Badge variant="secondary" className="text-xs mb-1">
              {nomeIdoso[medicamento.id_idoso]}
            </Badge>
          )}
          <h4 className="font-bold text-xl text-navy truncate">{medicamento.nome_remedio}</h4>
        </div>
      </div>
      <div className="space-y-2 mb-4">
        <div className="flex items-center gap-2">
          <Badge className="bg-success-bg text-success-text text-sm font-medium px-3 py-1.5">
            {medicamento.dosagem}
          </Badge>
        </div>
        {medicamento.instrucoes_uso && (
          <p className="text-base text-muted-foreground line-clamp-2">{medicamento.instrucoes_uso}</p>
        )}
      </div>
      <Separator className="my-3" />
      <div className="flex justify-end gap-1">
        <Button
          variant="ghost"
          size="icon"
          className="h-11 w-11 min-w-[44px] min-h-[44px]"
          aria-label={`Editar ${medicamento.nome_remedio}`}
          onClick={() => onEdit(medicamento)}
        >
          <Pencil className="h-5 w-5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-11 w-11 min-w-[44px] min-h-[44px] text-destructive hover:bg-destructive/10"
          aria-label={`Remover ${medicamento.nome_remedio}`}
          onClick={() => onDelete(medicamento.id)}
        >
          <Trash2 className="h-5 w-5" />
        </Button>
      </div>
    </div>
  );
}

function ParalelismoSection({
  benchmarkResult,
  benchmarkLoading,
  dashboardResult,
  dashboardLoading,
  isCuidador,
  vinculos,
  onRunBenchmark,
  onRunDashboard,
}: {
  benchmarkResult: BenchmarkParaleloResult | null;
  benchmarkLoading: boolean;
  dashboardResult: DashboardConcorrenteResult | null;
  dashboardLoading: boolean;
  isCuidador: boolean;
  vinculos: { id_idoso: string; nome_idoso: string }[];
  onRunBenchmark: () => void;
  onRunDashboard: () => void;
}) {
  return (
    <div className="space-y-4">
      {/* Demo section */}
      <div className="rounded-2xl border border-border bg-secondary p-5 animate-fade-in">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h3 className="font-semibold text-lg text-navy flex items-center gap-2">
              <Cpu className="h-5 w-5 text-primary" />
              Demonstração de paralelismo
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Compare o processamento sequencial vs paralelo de dados simulados.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={onRunBenchmark} disabled={benchmarkLoading} className="h-12 gap-2">
              <Zap className="h-5 w-5" />
              {benchmarkLoading ? "Executando..." : "Benchmark CPU"}
            </Button>
            <Button variant="secondary" onClick={onRunDashboard} disabled={dashboardLoading || !isCuidador || vinculos.length === 0} className="h-12 gap-2">
              <Database className="h-5 w-5" />
              {dashboardLoading ? "Carregando..." : "Dashboard Concorrente"}
            </Button>
          </div>
        </div>
      </div>

      {/* Benchmark results */}
      {benchmarkResult && (
        <div className="rounded-2xl border border-border bg-secondary p-5 animate-fade-in">
          <h3 className="mb-4 font-semibold text-lg text-navy flex items-center gap-2">
            <Cpu className="h-5 w-5 text-primary" />
            Resultado do Benchmark de Paralelismo (CPU-bound)
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <KPICard label="Modo usado" value={benchmarkResult.modo_usado} />
            <KPICard label="Speedup" value={`${benchmarkResult.speedup.toFixed(2)}x`} highlight />
            <KPICard label="Núcleos" value={`${benchmarkResult.nucleos_utilizados} / ${benchmarkResult.nucleos_disponiveis}`} />
            <KPICard label="Ambiente" value={benchmarkResult.ambiente} />
            <KPICard label="Tempo sequencial" value={`${benchmarkResult.tempo_sequencial_ms} ms`} />
            <KPICard label="Tempo paralelo" value={`${benchmarkResult.tempo_paralelo_ms} ms`} />
            <KPICard label="Registros" value={benchmarkResult.total_registros_processados.toLocaleString()} />
            <KPICard label="Resultados idênticos" value={benchmarkResult.resultados_identicos ? "Sim" : "Não"} />
          </div>
          {benchmarkResult.motivo_fallback && (
            <p className="mt-3 text-sm text-warning-text flex items-center gap-1 bg-warning-bg rounded-xl px-3 py-2">
              <AlertCircle className="h-4 w-4" />
              Fallback: {benchmarkResult.motivo_fallback}
            </p>
          )}
        </div>
      )}

      {/* Dashboard results */}
      {dashboardResult && (
        <div className="rounded-2xl border border-border bg-secondary p-5 animate-fade-in">
          <h3 className="mb-4 font-semibold text-lg text-navy flex items-center gap-2">
            <Zap className="h-5 w-5 text-primary" />
            Dashboard Concorrente (I/O-bound)
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <KPICard label="Speedup" value={`${dashboardResult.speedup.toFixed(2)}x`} highlight />
            <KPICard label="Tempo sequencial" value={`${dashboardResult.tempo_sequencial_ms} ms`} />
            <KPICard label="Tempo concorrente" value={`${dashboardResult.tempo_concorrente_ms} ms`} />
            <KPICard label="Seções com erro" value={Object.keys(dashboardResult.erros).length.toString()} />
          </div>
          {Object.keys(dashboardResult.erros).length > 0 && (
            <div className="mt-4">
              <p className="text-sm font-medium text-destructive mb-2">Erros:</p>
              <ul className="text-sm text-destructive space-y-1">
                {Object.entries(dashboardResult.erros).map(([key, msg]) => (
                  <li key={key} className="flex gap-2">
                    <AlertCircle className="h-3.5 w-3.5 flex-shrink-0" />
                    <span>{key}: {msg}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function MedicamentosPage() {
  const usuario = getUsuario();
  const isCuidador = usuario?.tipo_perfil === "CUIDADOR";
  const vinculos = useIdososVinculados(isCuidador);
  const nomeIdoso = useMemo(
    () => Object.fromEntries(vinculos.map((v) => [v.id_idoso, v.nome_idoso])),
    [vinculos],
  );

  const [medicamentos, setMedicamentos] = useState<Medicamento[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [benchmarkLoading, setBenchmarkLoading] = useState(false);
  const [benchmarkResult, setBenchmarkResult] = useState<BenchmarkParaleloResult | null>(null);
  const [dashboardLoading, setDashboardLoading] = useState(false);
  const [dashboardResult, setDashboardResult] = useState<DashboardConcorrenteResult | null>(null);

  const form = useForm<MedicamentoFormValues>({
    resolver: zodResolver(
      medicamentoSchema.refine((d) => !isCuidador || !!d.id_idoso, {
        message: "Selecione o idoso",
        path: ["id_idoso"],
      }),
    ),
    defaultValues: VAZIO,
  });

  const fetchMedicamentos = useCallback(async () => {
    try {
      setMedicamentos(await getMedicamentos());
    } catch (err) {
      toast.error(mensagemErro(err, "Erro ao carregar medicamentos"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMedicamentos();
  }, [fetchMedicamentos]);

  const handleOpenCreate = () => {
    setEditingId(null);
    form.reset(VAZIO);
    setDialogOpen(true);
  };

  const handleOpenEdit = (m: Medicamento) => {
    setEditingId(m.id);
    form.reset({
      nome_remedio: m.nome_remedio,
      dosagem: m.dosagem,
      instrucoes_uso: m.instrucoes_uso ?? "",
      id_idoso: m.id_idoso,
    });
    setDialogOpen(true);
  };

  const onSubmit = async ({ id_idoso, ...data }: MedicamentoFormValues) => {
    setSubmitting(true);
    try {
      if (editingId) {
        await updateMedicamento(editingId, data);
        toast.success("Medicamento atualizado!");
      } else {
        await createMedicamento(isCuidador ? { ...data, id_idoso } : data);
        toast.success("Medicamento cadastrado!");
      }
      setDialogOpen(false);
      fetchMedicamentos();
    } catch (err) {
      toast.error(mensagemErro(err, "Erro ao salvar medicamento"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteMedicamento(deleteId);
      toast.success("Medicamento removido!");
      fetchMedicamentos();
    } catch (err) {
      toast.error(mensagemErro(err, "Erro ao remover medicamento"));
    } finally {
      setDeleteId(null);
    }
  };

  const runBenchmark = async () => {
    setBenchmarkLoading(true);
    try {
      const result = await getBenchmarkParalelo(5000);
      setBenchmarkResult(result);
      toast.success(`Benchmark concluído: ${result.modo_usado} (${result.speedup}x speedup)`);
    } catch (err) {
      toast.error(mensagemErro(err, "Erro ao executar benchmark"));
    } finally {
      setBenchmarkLoading(false);
    }
  };

  const runDashboardConcorrente = async () => {
    if (!isCuidador || vinculos.length === 0) {
      toast.error("Selecione um idoso para testar o dashboard concorrente");
      return;
    }
    setDashboardLoading(true);
    try {
      const idosoId = vinculos[0].id_idoso;
      const result = await getDashboardConcorrente(idosoId);
      setDashboardResult(result);
      toast.success(`Dashboard concorrente: ${result.speedup}x speedup`);
    } catch (err) {
      toast.error(mensagemErro(err, "Erro ao executar dashboard concorrente"));
    } finally {
      setDashboardLoading(false);
    }
  };

  return (
    <AppLayout>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-3xl font-bold text-navy">Medicamentos</h2>
          <p className="text-base text-muted-foreground">
            {isCuidador ? "Remédios dos idosos que você acompanha" : "Seus remédios e tratamentos"}
          </p>
        </div>
        <Button onClick={handleOpenCreate} disabled={isCuidador && vinculos.length === 0} className="h-12 gap-2">
          <Plus className="h-5 w-5" />
          Novo medicamento
        </Button>
      </div>

      <ParalelismoSection
        benchmarkResult={benchmarkResult}
        benchmarkLoading={benchmarkLoading}
        dashboardResult={dashboardResult}
        dashboardLoading={dashboardLoading}
        isCuidador={isCuidador}
        vinculos={vinculos}
        onRunBenchmark={runBenchmark}
        onRunDashboard={runDashboardConcorrente}
      />

      {isCuidador && vinculos.length === 0 && !loading && (
        <div className="mb-6 rounded-2xl border border-dashed border-border bg-secondary/50 p-6 text-center animate-fade-in">
          <HeartHandshake className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
          <p className="text-sm text-muted-foreground">
            Você ainda não está vinculado a nenhum idoso. Vá em <strong className="text-primary">Meus Idosos</strong> para criar um vínculo.
          </p>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[...Array(2)].map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : medicamentos.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center animate-fade-in">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-secondary mb-4">
            <Pill className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-xl font-semibold text-navy mb-1">Nenhum medicamento cadastrado</h3>
          <p className="text-muted-foreground max-w-xs">
            {isCuidador && vinculos.length > 0
              ? "Adicione o primeiro remédio para o idoso que você acompanha."
              : "Comece cadastrando seu primeiro medicamento."}
          </p>
          <Button onClick={handleOpenCreate} className="mt-4 h-12 gap-2" disabled={isCuidador && vinculos.length === 0}>
            <Plus className="h-5 w-5" />
            Novo medicamento
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {medicamentos.map((m, idx) => (
            <MedicamentoCard
              key={m.id}
              medicamento={m}
              nomeIdoso={nomeIdoso}
              isCuidador={isCuidador}
              onEdit={handleOpenEdit}
              onDelete={setDeleteId}
              index={idx}
            />
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md rounded-3xl">
          <DialogHeader>
            <DialogTitle className="text-2xl text-navy">{editingId ? "Editar medicamento" : "Novo medicamento"}</DialogTitle>
            <DialogDescription className="text-muted-foreground">
              {editingId ? "Atualize os dados do remédio." : "Preencha os dados do novo remédio."}
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              {isCuidador && (
                <FormField
                  control={form.control}
                  name="id_idoso"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-base font-medium">Idoso</FormLabel>
                      <SeletorIdoso
                        vinculos={vinculos}
                        value={field.value}
                        onChange={field.onChange}
                        disabled={submitting || !!editingId}
                      />
                      <FormMessage className="flex items-center gap-1.5 text-sm text-destructive" />
                    </FormItem>
                  )}
                />
              )}
              <FormField
                control={form.control}
                name="nome_remedio"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-base font-medium">Nome do remédio</FormLabel>
                    <FormControl>
                      <Input className="h-12 text-lg" {...field} disabled={submitting} placeholder="Ex: Losartana" autoComplete="off" />
                    </FormControl>
                    <FormMessage className="flex items-center gap-1.5 text-sm text-destructive" />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="dosagem"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-base font-medium">Dosagem</FormLabel>
                    <FormControl>
                      <Input className="h-12 text-lg" placeholder="Ex: 50mg" {...field} disabled={submitting} />
                    </FormControl>
                    <FormMessage className="flex items-center gap-1.5 text-sm text-destructive" />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="instrucoes_uso"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-base font-medium">Instruções de uso</FormLabel>
                    <FormControl>
                      <Textarea className="h-24 text-lg" placeholder="Ex: Tomar 1 comprimido pela manhã" {...field} disabled={submitting} />
                    </FormControl>
                    <FormMessage className="flex items-center gap-1.5 text-sm text-destructive" />
                  </FormItem>
                )}
              />
              <DialogFooter className="gap-2">
                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)} disabled={submitting} className="flex-1 h-12">
                  Cancelar
                </Button>
                <Button type="submit" disabled={submitting} className="flex-1 h-12 gap-2">
                  {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {editingId ? "Salvar" : "Cadastrar"}
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-navy">Remover medicamento?</AlertDialogTitle>
            <AlertDialogDescription>Esta ação não pode ser desfeita.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="h-12">Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground h-12">
              Remover
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppLayout>
  );
}