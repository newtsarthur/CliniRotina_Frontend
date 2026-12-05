import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { HeartHandshake, Loader2, Trash2, UserPlus, Search, User } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { AppLayout } from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { mascararCpf } from "@/lib/masks";
import { createVinculo, deleteVinculo, getVinculos, mensagemErro, type Vinculo } from "@/services/api";

const vinculoSchema = z.object({
  cpf_idoso: z.string().refine((v) => v.replace(/\D/g, "").length === 11, "CPF deve ter 11 dígitos"),
  parentesco: z.string().max(50).optional(),
});

type VinculoForm = z.infer<typeof vinculoSchema>;

function SkeletonVinculoCard() {
  return (
    <div className="bg-card border border-border rounded-2xl p-5 animate-pulse-slow space-y-3">
      <div className="flex gap-3">
        <div className="h-12 w-12 rounded-xl bg-muted" />
        <div className="flex-1 space-y-2">
          <div className="h-5 w-3/4 rounded bg-muted" />
          <div className="h-4 w-1/2 rounded bg-muted" />
        </div>
      </div>
      <div className="h-8 w-20 rounded-xl bg-muted" />
    </div>
  );
}

function VinculoCard({
  vinculo,
  onDelete,
  index,
}: {
  vinculo: Vinculo;
  onDelete: (id: string) => void;
  index: number;
}) {
  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div
      className="bg-card border border-border rounded-2xl p-5 hover:shadow-md transition-shadow animate-slide-in-right"
      style={{ animationDelay: `${Math.min(index * 50, 300)}ms` }}
    >
      <div className="flex gap-3 mb-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-secondary flex-shrink-0">
          <User className="h-6 w-6 text-primary" aria-hidden="true" />
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="font-bold text-xl text-navy truncate">{vinculo.nome_idoso}</h4>
        </div>
      </div>
      <div className="space-y-1 mb-4">
        <p className="text-base text-muted-foreground">
          <strong>CPF: </strong>{vinculo.cpf_idoso}
        </p>
        {vinculo.parentesco && (
          <p className="text-base text-muted-foreground">
            <strong>Parentesco: </strong>{vinculo.parentesco}
          </p>
        )}
      </div>
      <Separator className="my-3" />
      <div className="flex justify-end">
        <Button
          variant="ghost"
          size="icon"
          className="h-11 w-11 min-w-[44px] min-h-[44px] text-destructive hover:bg-destructive/10"
          aria-label={`Remover vínculo com ${vinculo.nome_idoso}`}
          onClick={() => onDelete(vinculo.id)}
        >
          <Trash2 className="h-5 w-5" />
        </Button>
      </div>
    </div>
  );
}

function EmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center animate-fade-in">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-secondary mb-4">
        <HeartHandshake className="h-8 w-8 text-muted-foreground" />
      </div>
      <h3 className="text-xl font-semibold text-navy mb-1">Você ainda não acompanha nenhum idoso</h3>
      <p className="text-muted-foreground max-w-xs mb-4">
        Crie seu primeiro vínculo informando o CPF de um idoso já cadastrado no CliniRotina.
      </p>
      <Button onClick={onAdd} className="h-12 gap-2">
        <UserPlus className="h-5 w-5" />
        Vincular idoso
      </Button>
    </div>
  );
}

export default function VinculosPage() {
  const [vinculos, setVinculos] = useState<Vinculo[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<VinculoForm>({
    resolver: zodResolver(vinculoSchema),
    defaultValues: { cpf_idoso: "", parentesco: "" },
  });

  const carregar = useCallback(async () => {
    try {
      setVinculos(await getVinculos());
    } catch (err) {
      toast.error(mensagemErro(err, "Erro ao carregar vínculos"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const onSubmit = async ({ cpf_idoso, parentesco }: VinculoForm) => {
    setSubmitting(true);
    try {
      const novo = await createVinculo(cpf_idoso, parentesco || undefined);
      toast.success(`Vínculo criado com ${novo.nome_idoso}!`);
      form.reset();
      carregar();
    } catch (err) {
      toast.error(mensagemErro(err, "Erro ao criar vínculo"));
    } finally {
      setSubmitting(false);
    }
  };

  const remover = async (id: string) => {
    try {
      await deleteVinculo(id);
      toast.success("Vínculo removido.");
      carregar();
    } catch (err) {
      toast.error(mensagemErro(err, "Erro ao remover vínculo"));
    }
  };

  return (
    <AppLayout>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-3xl font-bold text-navy">Meus Idosos</h2>
          <p className="text-base text-muted-foreground">Idosos vinculados à sua conta de cuidador</p>
        </div>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <UserPlus className="h-5 w-5" /> Vincular novo idoso
          </CardTitle>
          <CardDescription>Informe o CPF de um idoso já cadastrado no CliniRotina.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="cpf_idoso"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-base font-medium">CPF do idoso</FormLabel>
                    <FormControl>
                      <Input
                        className="h-12 text-lg"
                        placeholder="000.000.000-00"
                        inputMode="numeric"
                        {...field}
                        onChange={(e) => field.onChange(mascararCpf(e.target.value))}
                        disabled={submitting}
                      />
                    </FormControl>
                    <FormMessage className="flex items-center gap-1.5 text-sm text-destructive" />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="parentesco"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-base font-medium">Parentesco (opcional)</FormLabel>
                    <FormControl>
                      <Input className="h-12 text-lg" placeholder="Ex: Filha, Neto, Enfermeira" {...field} disabled={submitting} />
                    </FormControl>
                    <FormMessage className="flex items-center gap-1.5 text-sm text-destructive" />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full h-12 gap-2" disabled={submitting}>
                {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                <UserPlus className="h-5 w-5" />
                Vincular
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[...Array(2)].map((_, i) => (
            <SkeletonVinculoCard key={i} />
          ))}
        </div>
      ) : vinculos.length === 0 ? (
        <EmptyState onAdd={() => {}} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {vinculos.map((v, idx) => (
            <VinculoCard key={v.id} vinculo={v} onDelete={remover} index={idx} />
          ))}
        </div>
      )}
    </AppLayout>
  );
}
