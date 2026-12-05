import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";
import { CalendarClock, FlaskConical, Loader2, MapPin, Pencil, Plus, Stethoscope, Trash2, Search, ChevronRight } from "lucide-react";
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
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  createCompromisso,
  deleteCompromisso,
  getCompromissos,
  getUsuario,
  mensagemErro,
  updateCompromisso,
  type Compromisso,
  type TipoCompromisso,
} from "@/services/api";

type Periodo = "futuros" | "passados" | "todos";

const compromissoSchema = z.object({
  id_idoso: z.string().optional(),
  tipo: z.enum(["CONSULTA", "EXAME"], { required_error: "Escolha o tipo" }),
  especialidade: z.string().trim().min(2, "Informe a especialidade ou o nome do exame").max(100),
  local_atendimento: z.string().max(255).optional(),
  data_hora: z.string().min(1, "Informe a data e a hora"),
  preparo: z.string().optional(),
});

type CompromissoForm = z.infer<typeof compromissoSchema>;

const VAZIO: CompromissoForm = {
  id_idoso: undefined,
  tipo: "CONSULTA",
  especialidade: "",
  local_atendimento: "",
  data_hora: "",
  preparo: "",
};

const formatarData = (iso: string) => {
  const texto = format(parseISO(iso), "EEEE, dd 'de' MMMM 'de' yyyy 'às' HH:mm", { locale: ptBR });
  return texto.charAt(0).toUpperCase() + texto.slice(1);
};

const formatarDataCurta = (iso: string) => {
  return format(parseISO(iso), "dd/MM/yyyy HH:mm", { locale: ptBR });
};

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
      <div className="h-8 w-32 rounded-xl bg-muted" />
    </div>
  );
}

function EmptyState({ isCuidador, vinculos, onAdd }: { isCuidador: boolean; vinculos: typeof vinculos; onAdd: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center animate-fade-in">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-secondary mb-4">
        <CalendarClock className="h-8 w-8 text-muted-foreground" />
      </div>
      <h3 className="text-xl font-semibold text-navy mb-1">Nenhum compromisso encontrado</h3>
      <p className="text-muted-foreground max-w-xs mb-4">
        {isCuidador && vinculos.length > 0
          ? "Agende a primeira consulta ou exame para o idoso que você acompanha."
          : "Comece agendando sua primeira consulta ou exame."}
      </p>
      <Button onClick={onAdd} className="h-12 gap-2" disabled={isCuidador && vinculos.length === 0}>
        <Plus className="h-5 w-5" />
        Agendar
      </Button>
    </div>
  );
}

function CommitmentCard({
  compromisso,
  nomeIdoso,
  isCuidador,
  onEdit,
  onDelete,
  index,
}: {
  compromisso: Compromisso;
  nomeIdoso: Record<string, string>;
  isCuidador: boolean;
  onEdit: (c: Compromisso) => void;
  onDelete: (id: string) => void;
  index: number;
}) {
  const Icone = compromisso.tipo === "EXAME" ? FlaskConical : Stethoscope;
  const isPassado = new Date(compromisso.data_hora) < new Date();
  const tipoLabel = compromisso.tipo === "EXAME" ? "Exame" : "Consulta";

  return (
    <div
      className={`bg-card border rounded-2xl p-5 transition-all hover:shadow-md animate-slide-in-right ${
        isPassado ? "border-border/50 opacity-80" : "border-border"
      }`}
      style={{ animationDelay: `${Math.min(index * 50, 300)}ms` }}
    >
      <div className="flex gap-3">
        <div className={`flex h-12 w-12 items-center justify-center rounded-xl shrink-0 ${
          compromisso.tipo === "EXAME"
            ? "bg-warning-bg text-warning-text"
            : "bg-success-bg text-success-text"
        }`}>
          <Icone className="h-6 w-6" aria-hidden="true" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <h4 className="font-bold text-xl text-navy truncate">{compromisso.especialidade}</h4>
            <Badge
              variant={compromisso.tipo === "EXAME" ? "secondary" : "default"}
              className="text-xs font-medium"
            >
              {tipoLabel}
            </Badge>
            {isCuidador && nomeIdoso[compromisso.id_idoso] && (
              <Badge variant="secondary" className="text-xs font-medium">
                {nomeIdoso[compromisso.id_idoso]}
              </Badge>
            )}
            {isPassado && (
              <Badge variant="secondary" className="text-xs font-medium bg-muted text-muted-foreground">
                Concluído
              </Badge>
            )}
          </div>
          <p className="text-base text-muted-foreground flex items-center gap-1">
            <CalendarClock className="h-4 w-4" aria-hidden="true" />
            {formatarData(compromisso.data_hora)}
          </p>
          {compromisso.local_atendimento && (
            <p className="flex items-center gap-1 text-base text-muted-foreground mt-1">
              <MapPin className="h-4 w-4" aria-hidden="true" />
              {compromisso.local_atendimento}
            </p>
          )}
          {compromisso.preparo && (
            <p className="text-base text-muted-foreground mt-1">
              <strong>Preparo:</strong> {compromisso.preparo}
            </p>
          )}
        </div>
      </div>
      <Separator className="my-3" />
      <div className="flex justify-end gap-1">
        <Button
          variant="ghost"
          size="icon"
          className="h-11 w-11 min-w-[44px] min-h-[44px]"
          aria-label={`Editar ${tipoLabel.toLowerCase()}`}
          onClick={() => onEdit(compromisso)}
        >
          <Pencil className="h-5 w-5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-11 w-11 min-w-[44px] min-h-[44px] text-destructive hover:bg-destructive/10"
          aria-label={`Remover ${tipoLabel.toLowerCase()}`}
          onClick={() => onDelete(compromisso.id)}
        >
          <Trash2 className="h-5 w-5" />
        </Button>
      </div>
    </div>
  );
}

export default function ConsultasPage() {
  const usuario = getUsuario();
  const isCuidador = usuario?.tipo_perfil === "CUIDADOR";
  const vinculos = useIdososVinculados(isCuidador);
  const nomeIdoso = useMemo(
    () => Object.fromEntries(vinculos.map((v) => [v.id_idoso, v.nome_idoso])),
    [vinculos],
  );

  const [compromissos, setCompromissos] = useState<Compromisso[]>([]);
  const [periodo, setPeriodo] = useState<Periodo>("futuros");
  const [tipoFiltro, setTipoFiltro] = useState<"TODOS" | TipoCompromisso>("TODOS");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editando, setEditando] = useState<Compromisso | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  const form = useForm<CompromissoForm>({
    resolver: zodResolver(
      compromissoSchema
        .refine((d) => !isCuidador || !!d.id_idoso, { message: "Selecione o idoso", path: ["id_idoso"] })
        .refine((d) => (editando && d.data_hora === editando.data_hora.slice(0, 16)) || new Date(d.data_hora) > new Date(), {
          message: "A data e hora não podem estar no passado",
          path: ["data_hora"],
        }),
    ),
    defaultValues: VAZIO,
  });

  const carregar = useCallback(async () => {
    setLoading(true);
    try {
      setCompromissos(
        await getCompromissos({ periodo, tipo: tipoFiltro === "TODOS" ? undefined : tipoFiltro }),
      );
    } catch (err) {
      toast.error(mensagemErro(err, "Erro ao carregar compromissos"));
    } finally {
      setLoading(false);
    }
  }, [periodo, tipoFiltro]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const abrirNovo = () => {
    setEditando(null);
    form.reset(VAZIO);
    setDialogOpen(true);
  };

  const abrirEdicao = (c: Compromisso) => {
    setEditando(c);
    form.reset({
      id_idoso: c.id_idoso,
      tipo: c.tipo,
      especialidade: c.especialidade,
      local_atendimento: c.local_atendimento ?? "",
      data_hora: c.data_hora.slice(0, 16),
      preparo: c.preparo ?? "",
    });
    setDialogOpen(true);
  };

  const onSubmit = async ({ id_idoso, ...data }: CompromissoForm) => {
    setSubmitting(true);
    try {
      if (editando) {
        const { data_hora, ...resto } = data;
        const mudouData = data_hora !== editando.data_hora.slice(0, 16);
        await updateCompromisso(editando.id, mudouData ? data : resto);
        toast.success("Compromisso atualizado!");
      } else {
        await createCompromisso(isCuidador ? { ...data, id_idoso } : data);
        toast.success(data.tipo === "EXAME" ? "Exame agendado!" : "Consulta agendada!");
      }
      setDialogOpen(false);
      carregar();
    } catch (err) {
      toast.error(mensagemErro(err, "Erro ao salvar compromisso"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteCompromisso(deleteId);
      toast.success("Compromisso removido!");
      carregar();
    } catch (err) {
      toast.error(mensagemErro(err, "Erro ao remover compromisso"));
    } finally {
      setDeleteId(null);
    }
  };

  const tipoAtual = form.watch("tipo");
  const compromissosFiltrados = useMemo(() => {
    if (!searchTerm) return compromissos;
    const term = searchTerm.toLowerCase();
    return compromissos.filter(
      (c) =>
        c.especialidade.toLowerCase().includes(term) ||
        c.local_atendimento?.toLowerCase().includes(term) ||
        c.preparo?.toLowerCase().includes(term) ||
        (isCuidador && nomeIdoso[c.id_idoso]?.toLowerCase().includes(term)),
    );
  }, [compromissos, searchTerm, isCuidador, nomeIdoso]);

  return (
    <AppLayout>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-3xl font-bold text-navy">Consultas e Exames</h2>
          <p className="text-base text-muted-foreground">
            {isCuidador ? "Agenda médica dos idosos que você acompanha" : "Sua agenda médica"}
          </p>
        </div>
        <Button onClick={abrirNovo} disabled={isCuidador && vinculos.length === 0} className="h-12 gap-2">
          <Plus className="h-5 w-5" />
          Agendar
        </Button>
      </div>

      {/* Filters */}
      <div className="mb-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
        <Tabs value={periodo} onValueChange={(v) => setPeriodo(v as Periodo)} className="flex-1">
          <TabsList className="flex gap-1 bg-secondary p-1 rounded-xl">
            <TabsTrigger value="futuros" className="px-4 py-2 text-sm rounded-lg">
              Próximos
            </TabsTrigger>
            <TabsTrigger value="passados" className="px-4 py-2 text-sm rounded-lg">
              Anteriores
            </TabsTrigger>
            <TabsTrigger value="todos" className="px-4 py-2 text-sm rounded-lg">
              Todos
            </TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="flex flex-1 sm:flex-none gap-2 items-center">
          <Select value={tipoFiltro} onValueChange={(v) => setTipoFiltro(v as typeof tipoFiltro)} className="flex-1 max-w-[200px]">
            <SelectTrigger className="h-12">
              <SelectValue placeholder="Tipo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="TODOS">Consultas e exames</SelectItem>
              <SelectItem value="CONSULTA">Só consultas</SelectItem>
              <SelectItem value="EXAME">Só exames</SelectItem>
            </SelectContent>
          </Select>
          <div className="relative flex-1 max-w-[300px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" aria-hidden="true" />
            <Input
              type="search"
              placeholder="Buscar..."
              className="h-12 pl-10 pr-4 text-base"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              aria-label="Buscar compromissos"
            />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[...Array(2)].map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : compromissosFiltrados.length === 0 ? (
        <EmptyState isCuidador={isCuidador} vinculos={vinculos} onAdd={abrirNovo} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {compromissosFiltrados.map((c, idx) => (
            <CommitmentCard
              key={c.id}
              compromisso={c}
              nomeIdoso={nomeIdoso}
              isCuidador={isCuidador}
              onEdit={abrirEdicao}
              onDelete={setDeleteId}
              index={idx}
            />
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg rounded-3xl">
          <DialogHeader>
            <DialogTitle className="text-2xl text-navy">{editando ? "Editar compromisso" : "Agendar consulta ou exame"}</DialogTitle>
            <DialogDescription className="text-muted-foreground">Os horários seguem o fuso de Brasília.</DialogDescription>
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
                        disabled={submitting || !!editando}
                      />
                      <FormMessage className="flex items-center gap-1.5 text-sm text-destructive" />
                    </FormItem>
                  )}
                />
              )}
              <div className="grid grid-cols-2 gap-3">
                <FormField
                  control={form.control}
                  name="tipo"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-base font-medium">Tipo</FormLabel>
                      <Select value={field.value} onValueChange={field.onChange} disabled={submitting}>
                        <FormControl>
                          <SelectTrigger className="h-12">
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="CONSULTA">Consulta</SelectItem>
                          <SelectItem value="EXAME">Exame</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage className="flex items-center gap-1.5 text-sm text-destructive" />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="data_hora"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-base font-medium">Data e hora</FormLabel>
                      <FormControl>
                        <Input type="datetime-local" className="h-12 text-lg" {...field} disabled={submitting} />
                      </FormControl>
                      <FormMessage className="flex items-center gap-1.5 text-sm text-destructive" />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="especialidade"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-base font-medium">{tipoAtual === "EXAME" ? "Exame" : "Especialidade"}</FormLabel>
                    <FormControl>
                      <Input
                        className="h-12 text-lg"
                        placeholder={tipoAtual === "EXAME" ? "Ex: Hemograma completo" : "Ex: Cardiologia"}
                        {...field}
                        disabled={submitting}
                      />
                    </FormControl>
                    <FormMessage className="flex items-center gap-1.5 text-sm text-destructive" />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="local_atendimento"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-base font-medium">Local</FormLabel>
                    <FormControl>
                      <Input
                        className="h-12 text-lg"
                        placeholder="Ex: UBS Centro, sala 3"
                        {...field}
                        disabled={submitting}
                      />
                    </FormControl>
                    <FormMessage className="flex items-center gap-1.5 text-sm text-destructive" />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="preparo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-base font-medium">Preparo / observações</FormLabel>
                    <FormControl>
                      <Textarea className="h-24 text-lg" placeholder="Ex: Jejum de 8 horas" {...field} disabled={submitting} />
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
                  {editando ? "Salvar" : "Agendar"}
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
            <AlertDialogTitle className="text-navy">Remover compromisso?</AlertDialogTitle>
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