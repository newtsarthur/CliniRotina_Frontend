import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { Eye, EyeOff, Pill, ShieldCheck, ChevronRight } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { login, mensagemErro } from "@/services/api";
import { mascararCpf } from "@/lib/masks";

const loginSchema = z.object({
  cpf: z.string().refine((v) => v.replace(/\D/g, "").length === 11, "CPF deve ter 11 dígitos"),
  senha: z.string().min(6, "Senha deve ter no mínimo 6 caracteres"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [searchParams] = useSearchParams();

  useEffect(() => {
    if (searchParams.get("expirado")) toast.warning("Sua sessão expirou. Faça login novamente.");
  }, [searchParams]);

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { cpf: "", senha: "" },
  });

  const onSubmit = async (data: LoginFormValues) => {
    setLoading(true);
    try {
      const usuario = await login(data.cpf, data.senha);
      toast.success(`Bem-vindo(a), ${usuario.nome}!`);
      navigate("/medicamentos");
    } catch (err: unknown) {
      toast.error(mensagemErro(err, "CPF ou senha incorretos."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background p-4">
      {/* Desktop: two-column layout */}
      <div className="hidden lg:grid lg:grid-cols-2 lg:gap-8 lg:min-h-[600px]">
        {/* Left panel - gradient */}
        <div className="relative rounded-3xl bg-gradient-to-br from-primary to-navy p-8 text-white flex flex-col justify-between">
          <div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/20">
              <Pill className="h-6 w-6" aria-hidden="true" />
            </div>
            <h1 className="mt-6 text-3xl font-bold">Bem-vindo ao CliniRotina</h1>
            <p className="mt-3 text-lg opacity-90">
              Gestão de medicamentos e rotinas de cuidado com acessibilidade em primeiro lugar.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4 mt-8">
            <div className="rounded-2xl bg-white/10 p-4 border border-white/20">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/50 mb-3">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="font-semibold text-lg">Letras grandes</h3>
              <p className="text-sm opacity-80 mt-1">Tamanho ajustável em 3 níveis</p>
            </div>
            <div className="rounded-2xl bg-white/10 p-4 border border-white/20">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/50 mb-3">
                <Eye className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="font-semibold text-lg">Alto contraste</h3>
              <p className="text-sm opacity-80 mt-1">Modo acessível com um clique</p>
            </div>
          </div>
        </div>

        {/* Right panel - form */}
        <div className="flex items-center justify-center p-4">
          <div className="w-full max-w-md space-y-6 rounded-3xl bg-card p-8 shadow-xl border border-border">
            {/* Segmented control */}
            <div className="flex items-center justify-between">
              <div className="flex h-10 items-center gap-1 rounded-xl bg-secondary p-1" role="tablist" aria-label="Alternar modo">
                <button
                  role="tab"
                  aria-selected="true"
                  className="flex h-full items-center gap-2 px-4 rounded-lg text-sm font-medium bg-primary text-primary-foreground"
                  disabled
                >
                  Entrar
                </button>
                <Link
                  to="/register"
                  role="tab"
                  aria-selected="false"
                  className="flex h-full items-center gap-2 px-4 rounded-lg text-sm font-medium text-navy hover:text-navy transition-colors"
                >
                  Criar conta
                </Link>
              </div>
            </div>

            <div className="flex flex-col items-center gap-2 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary">
                <Pill className="h-6 w-6 text-primary-foreground" aria-hidden="true" />
              </div>
              <h1 className="text-2xl font-bold text-navy">Entrar</h1>
              <p className="text-sm text-muted-foreground">Acesse sua conta no CliniRotina</p>
            </div>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                <FormField
                  control={form.control}
                  name="cpf"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-base font-medium">CPF</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="000.000.000-00"
                          inputMode="numeric"
                          className="h-14 text-lg"
                          {...field}
                          onChange={(e) => field.onChange(mascararCpf(e.target.value))}
                          disabled={loading}
                          autoComplete="username"
                        />
                      </FormControl>
                      <FormMessage className="flex items-center gap-1.5 text-sm text-destructive" />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="senha"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-base font-medium">Senha</FormLabel>
                      <div className="relative">
                        <FormControl>
                          <Input
                            type={showPassword ? "text" : "password"}
                            placeholder="••••••"
                            className="h-14 text-lg pr-12"
                            {...field}
                            disabled={loading}
                            autoComplete="current-password"
                          />
                        </FormControl>
                        <button
                          type="button"
                          onClick={() => setShowPassword((v) => !v)}
                          className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                          tabIndex={-1}
                          aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                        >
                          {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                        </button>
                      </div>
                      <FormMessage className="flex items-center gap-1.5 text-sm text-destructive" />
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-full h-14 text-lg font-medium gap-2" disabled={loading}>
                  {loading ? "Entrando..." : "Entrar"}
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </form>
            </Form>
          </div>
        </div>
      </div>

      {/* Mobile: single column */}
      <div className="lg:hidden space-y-6">
        {/* Top gradient banner */}
        <div className="rounded-3xl bg-gradient-to-br from-primary to-navy p-6 text-white">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/20">
              <Pill className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Bem-vindo ao CliniRotina</h1>
              <p className="text-sm opacity-90">Gestão de medicamentos e rotinas de cuidado</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 mt-6">
            <div className="rounded-xl bg-white/10 p-3 border border-white/20">
              <div className="flex h-8 w-8 items-center justify-center rounded bg-primary/50 mb-2">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              </div>
              <h3 className="font-semibold text-sm">Letras grandes</h3>
              <p className="text-xs opacity-80">Tamanho ajustável</p>
            </div>
            <div className="rounded-xl bg-white/10 p-3 border border-white/20">
              <div className="flex h-8 w-8 items-center justify-center rounded bg-primary/50 mb-2">
                <Eye className="h-4 w-4" aria-hidden="true" />
              </div>
              <h3 className="font-semibold text-sm">Alto contraste</h3>
              <p className="text-xs opacity-80">Modo acessível</p>
            </div>
          </div>
        </div>

        {/* Form card */}
        <div className="rounded-3xl bg-card p-6 shadow-xl border border-border space-y-6">
          {/* Segmented control */}
          <div className="flex h-10 items-center gap-1 rounded-xl bg-secondary p-1" role="tablist" aria-label="Alternar modo">
            <button
              role="tab"
              aria-selected="true"
              className="flex h-full flex-1 items-center justify-center gap-2 rounded-lg text-sm font-medium bg-primary text-primary-foreground"
              disabled
            >
              Entrar
            </button>
            <Link
              to="/register"
              role="tab"
              aria-selected="false"
              className="flex h-full flex-1 items-center justify-center gap-2 rounded-lg text-sm font-medium text-navy hover:text-navy transition-colors"
            >
              Criar conta
            </Link>
          </div>

          <div className="flex flex-col items-center gap-2 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary">
              <Pill className="h-6 w-6 text-primary-foreground" aria-hidden="true" />
            </div>
            <h1 className="text-2xl font-bold text-navy">Entrar</h1>
            <p className="text-sm text-muted-foreground">Acesse sua conta no CliniRotina</p>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
              <FormField
                control={form.control}
                name="cpf"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-base font-medium">CPF</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="000.000.000-00"
                        inputMode="numeric"
                        className="h-14 text-lg"
                        {...field}
                        onChange={(e) => field.onChange(mascararCpf(e.target.value))}
                        disabled={loading}
                        autoComplete="username"
                      />
                    </FormControl>
                    <FormMessage className="flex items-center gap-1.5 text-sm text-destructive" />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="senha"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-base font-medium">Senha</FormLabel>
                    <div className="relative">
                      <FormControl>
                        <Input
                          type={showPassword ? "text" : "password"}
                          placeholder="••••••"
                          className="h-14 text-lg pr-12"
                          {...field}
                          disabled={loading}
                          autoComplete="current-password"
                        />
                      </FormControl>
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                        tabIndex={-1}
                        aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                      >
                        {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                      </button>
                    </div>
                    <FormMessage className="flex items-center gap-1.5 text-sm text-destructive" />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full h-14 text-lg font-medium gap-2" disabled={loading}>
                {loading ? "Entrando..." : "Entrar"}
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </form>
          </Form>
        </div>
      </div>
    </div>
  );
}