import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { HeartHandshake, Pill, UserPlus, UserRound, ChevronRight } from "lucide-react";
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
import { mascararCpf, mascararTelefone } from "@/lib/masks";
import { register, mensagemErro } from "@/services/api";

const registerSchema = z
  .object({
    nome: z.string().trim().min(2, "Informe o nome completo"),
    cpf: z.string().refine((v) => v.replace(/\D/g, "").length === 11, "CPF deve ter 11 dígitos"),
    telefone: z
      .string()
      .refine((v) => v === "" || v.replace(/\D/g, "").length >= 10, "Telefone incompleto"),
    senha: z.string().min(6, "A senha deve ter no mínimo 6 caracteres"),
    confirmarSenha: z.string(),
    tipo_perfil: z.enum(["IDOSO", "CUIDADOR"], { required_error: "Escolha um perfil" }),
  })
  .refine((d) => d.senha === d.confirmarSenha, {
    message: "As senhas não coincidem",
    path: ["confirmarSenha"],
  });

type RegisterValues = z.infer<typeof registerSchema>;

const PERFIS = [
  {
    value: "IDOSO",
    label: "Sou idoso / paciente",
    desc: "Organizo meus remédios e consultas",
    icon: UserRound,
  },
  {
    value: "CUIDADOR",
    label: "Sou cuidador / familiar",
    desc: "Acompanho a rotina de um idoso",
    icon: HeartHandshake,
  },
] as const;

export default function Register() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const form = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { nome: "", cpf: "", telefone: "", senha: "", confirmarSenha: "", tipo_perfil: "IDOSO" },
  });

  const onSubmit = async ({ confirmarSenha: _, telefone, ...data }: RegisterValues) => {
    setLoading(true);
    try {
      await register({ ...data, telefone: telefone || undefined } as Parameters<typeof register>[0]);
      toast.success("Conta criada com sucesso!");
      navigate("/medicamentos");
    } catch (err) {
      toast.error(mensagemErro(err, "Não foi possível criar a conta."));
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
                <UserRound className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="font-semibold text-lg">Letras grandes</h3>
              <p className="text-sm opacity-80 mt-1">Tamanho ajustável em 3 níveis</p>
            </div>
            <div className="rounded-2xl bg-white/10 p-4 border border-white/20">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/50 mb-3">
                <HeartHandshake className="h-5 w-5" aria-hidden="true" />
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
            <div className="flex h-10 items-center gap-1 rounded-xl bg-secondary p-1" role="tablist" aria-label="Alternar modo">
              <Link
                to="/login"
                role="tab"
                aria-selected="false"
                className="flex h-full items-center justify-center gap-2 px-4 rounded-lg text-sm font-medium text-navy hover:text-navy transition-colors"
              >
                Entrar
              </Link>
              <button
                role="tab"
                aria-selected="true"
                className="flex h-full flex-1 items-center justify-center gap-2 rounded-lg text-sm font-medium bg-primary text-primary-foreground"
                disabled
              >
                Criar conta
              </button>
            </div>

            <div className="flex flex-col items-center gap-2 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary">
                <UserPlus className="h-6 w-6 text-primary-foreground" aria-hidden="true" />
              </div>
              <h1 className="text-2xl font-bold text-navy">Criar conta</h1>
              <p className="text-sm text-muted-foreground">Cadastre-se no CliniRotina</p>
            </div>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                {/* Perfil - Segmented style cards */}
                <FormField
                  control={form.control}
                  name="tipo_perfil"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-base font-medium">Perfil</FormLabel>
                      <FormControl>
                        <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Tipo de perfil">
                          {PERFIS.map(({ value, label, desc, icon: Icon }) => (
                            <label
                              key={value}
                              className={cn(
                                "flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 p-4 text-center transition-all",
                                field.value === value
                                  ? "border-primary bg-primary/5"
                                  : "border-border hover:border-primary/50 hover:bg-secondary"
                              )}
                            >
                              <input
                                type="radio"
                                value={value}
                                checked={field.value === value}
                                onChange={() => field.onChange(value)}
                                className="sr-only"
                                aria-label={label}
                              />
                              <Icon className="h-7 w-7 text-primary" aria-hidden="true" />
                              <span className="font-semibold text-base text-navy">{label}</span>
                              <span className="text-sm text-muted-foreground">{desc}</span>
                            </label>
                          ))}
                        </div>
                      </FormControl>
                      <FormMessage className="flex items-center gap-1.5 text-sm text-destructive" />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="nome"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-base font-medium">Nome completo</FormLabel>
                      <FormControl>
                        <Input
                          className="h-14 text-lg"
                          {...field}
                          disabled={loading}
                          autoComplete="name"
                          placeholder="João da Silva"
                        />
                      </FormControl>
                      <FormMessage className="flex items-center gap-1.5 text-sm text-destructive" />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-3">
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
                            autoComplete="off"
                          />
                        </FormControl>
                        <FormMessage className="flex items-center gap-1.5 text-sm text-destructive" />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="telefone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-base font-medium">Telefone (opcional)</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="(00) 00000-0000"
                            inputMode="tel"
                            className="h-14 text-lg"
                            {...field}
                            onChange={(e) => field.onChange(mascararTelefone(e.target.value))}
                            disabled={loading}
                            autoComplete="tel"
                          />
                        </FormControl>
                        <FormMessage className="flex items-center gap-1.5 text-sm text-destructive" />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="senha"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-base font-medium">Senha</FormLabel>
                      <FormControl>
                        <Input
                          type="password"
                          className="h-14 text-lg"
                          {...field}
                          disabled={loading}
                          autoComplete="new-password"
                          placeholder="••••••"
                        />
                      </FormControl>
                      <FormMessage className="flex items-center gap-1.5 text-sm text-destructive" />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="confirmarSenha"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-base font-medium">Confirmar senha</FormLabel>
                      <FormControl>
                        <Input
                          type="password"
                          className="h-14 text-lg"
                          {...field}
                          disabled={loading}
                          autoComplete="new-password"
                          placeholder="••••••"
                        />
                      </FormControl>
                      <FormMessage className="flex items-center gap-1.5 text-sm text-destructive" />
                    </FormItem>
                  )}
                />

                <Button type="submit" className="w-full h-14 text-lg font-medium gap-2" disabled={loading}>
                  {loading ? "Cadastrando..." : "Criar conta"}
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </form>
            </Form>

            <p className="text-center text-sm text-muted-foreground">
              Já tem conta?{" "}
              <Link to="/login" className="font-medium text-primary hover:underline">
                Entrar
              </Link>
            </p>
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
                <UserRound className="h-4 w-4" aria-hidden="true" />
              </div>
              <h3 className="font-semibold text-sm">Letras grandes</h3>
              <p className="text-xs opacity-80">Tamanho ajustável</p>
            </div>
            <div className="rounded-xl bg-white/10 p-3 border border-white/20">
              <div className="flex h-8 w-8 items-center justify-center rounded bg-primary/50 mb-2">
                <HeartHandshake className="h-4 w-4" aria-hidden="true" />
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
            <Link
              to="/login"
              role="tab"
              aria-selected="false"
              className="flex h-full flex-1 items-center justify-center gap-2 rounded-lg text-sm font-medium text-navy hover:text-navy transition-colors"
            >
              Entrar
            </Link>
            <button
              role="tab"
              aria-selected="true"
              className="flex h-full flex-1 items-center justify-center gap-2 rounded-lg text-sm font-medium bg-primary text-primary-foreground"
              disabled
            >
              Criar conta
            </button>
          </div>

          <div className="flex flex-col items-center gap-2 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary">
              <UserPlus className="h-6 w-6 text-primary-foreground" aria-hidden="true" />
            </div>
            <h1 className="text-2xl font-bold text-navy">Criar conta</h1>
            <p className="text-sm text-muted-foreground">Cadastre-se no CliniRotina</p>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="tipo_perfil"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-base font-medium">Perfil</FormLabel>
                    <FormControl>
                      <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Tipo de perfil">
                        {PERFIS.map(({ value, label, desc, icon: Icon }) => (
                          <label
                            key={value}
                            className={cn(
                              "flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 p-4 text-center transition-all",
                              field.value === value
                                ? "border-primary bg-primary/5"
                                : "border-border hover:border-primary/50 hover:bg-secondary"
                            )}
                          >
                            <input
                              type="radio"
                              value={value}
                              checked={field.value === value}
                              onChange={() => field.onChange(value)}
                              className="sr-only"
                              aria-label={label}
                            />
                            <Icon className="h-7 w-7 text-primary" aria-hidden="true" />
                            <span className="font-semibold text-base text-navy">{label}</span>
                            <span className="text-sm text-muted-foreground">{desc}</span>
                          </label>
                        ))}
                      </div>
                    </FormControl>
                    <FormMessage className="flex items-center gap-1.5 text-sm text-destructive" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="nome"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-base font-medium">Nome completo</FormLabel>
                    <FormControl>
                      <Input
                        className="h-14 text-lg"
                        {...field}
                        disabled={loading}
                        autoComplete="name"
                        placeholder="João da Silva"
                      />
                    </FormControl>
                    <FormMessage className="flex items-center gap-1.5 text-sm text-destructive" />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-3">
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
                          autoComplete="off"
                        />
                      </FormControl>
                      <FormMessage className="flex items-center gap-1.5 text-sm text-destructive" />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="telefone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-base font-medium">Telefone (opcional)</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="(00) 00000-0000"
                          inputMode="tel"
                          className="h-14 text-lg"
                          {...field}
                          onChange={(e) => field.onChange(mascararTelefone(e.target.value))}
                          disabled={loading}
                          autoComplete="tel"
                        />
                      </FormControl>
                      <FormMessage className="flex items-center gap-1.5 text-sm text-destructive" />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="senha"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-base font-medium">Senha</FormLabel>
                    <FormControl>
                      <Input
                        type="password"
                        className="h-14 text-lg"
                        {...field}
                        disabled={loading}
                        autoComplete="new-password"
                        placeholder="••••••"
                      />
                    </FormControl>
                    <FormMessage className="flex items-center gap-1.5 text-sm text-destructive" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="confirmarSenha"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-base font-medium">Confirmar senha</FormLabel>
                    <FormControl>
                      <Input
                        type="password"
                        className="h-14 text-lg"
                        {...field}
                        disabled={loading}
                        autoComplete="new-password"
                        placeholder="••••••"
                      />
                    </FormControl>
                    <FormMessage className="flex items-center gap-1.5 text-sm text-destructive" />
                  </FormItem>
                )}
              />

              <Button type="submit" className="w-full h-14 text-lg font-medium gap-2" disabled={loading}>
                {loading ? "Cadastrando..." : "Criar conta"}
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </form>
          </Form>

          <p className="text-center text-sm text-muted-foreground">
            Já tem conta?{" "}
            <Link to="/login" className="font-medium text-primary hover:underline">
              Entrar
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}