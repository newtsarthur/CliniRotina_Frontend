import { NavLink, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { CalendarClock, Contrast, HeartHandshake, LogOut, Pill, Type, Volume2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { getUsuario, logout } from "@/services/api";
import { useAccessibility } from "@/contexts/AccessibilityContext";

export function AppLayout({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const usuario = getUsuario();
  const { fontSize, setFontSize, highContrast, toggleHighContrast, speaking, toggleSpeak } = useAccessibility();

  const links = [
    { to: "/medicamentos", label: "Medicamentos", icon: Pill },
    { to: "/consultas", label: "Consultas e Exames", icon: CalendarClock },
    ...(usuario?.tipo_perfil === "CUIDADOR"
      ? [{ to: "/vinculos", label: "Meus Idosos", icon: HeartHandshake }]
      : []),
  ];

  const handleLogout = () => {
    logout();
    toast.success("Você saiu da sua conta.");
    navigate("/login");
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Accessibility Bar */}
      <div className="bg-secondary border-b border-border px-4 py-2">
        <div className="mx-auto max-w-6xl flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3" role="group" aria-label="Acessibilidade">
            <Button
              variant="ghost"
              size="sm"
              className="h-10 min-w-[48px] gap-2 text-sm"
              onClick={() => setFontSize(100)}
              aria-pressed={fontSize === 100}
              aria-label={fontSize === 100 ? "Tamanho da letra normal (atual)" : "Tamanho da letra normal"}
            >
              <Type className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">A</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-10 min-w-[48px] gap-2 text-base"
              onClick={() => setFontSize(112)}
              aria-pressed={fontSize === 112}
              aria-label={fontSize === 112 ? "Tamanho da letra médio (atual)" : "Tamanho da letra médio"}
            >
              <Type className="h-5 w-5" aria-hidden="true" />
              <span className="hidden sm:inline">A</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-10 min-w-[48px] gap-2 text-lg"
              onClick={() => setFontSize(125)}
              aria-pressed={fontSize === 125}
              aria-label={fontSize === 125 ? "Tamanho da letra grande (atual)" : "Tamanho da letra grande"}
            >
              <Type className="h-6 w-6" aria-hidden="true" />
              <span className="hidden sm:inline">A</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-10 min-w-[48px] gap-2"
              onClick={toggleHighContrast}
              aria-pressed={highContrast}
              aria-label={highContrast ? "Desativar alto contraste" : "Ativar alto contraste"}
            >
              <Contrast className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Contraste</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-10 min-w-[48px] gap-2"
              onClick={toggleSpeak}
              aria-pressed={speaking}
              aria-label={speaking ? "Parar leitura em voz alta" : "Ler página em voz alta"}
            >
              <Volume2 className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Ler</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-40">
        <div className="mx-auto max-w-6xl px-4">
          <div className="flex flex-wrap items-center justify-between gap-3 py-3">
            {/* Logo */}
            <div className="flex items-center gap-3 shrink-0">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
                <Pill className="h-5 w-5 text-primary-foreground" aria-hidden="true" />
              </div>
              <span className="text-xl font-bold text-navy hidden sm:block">CliniRotina</span>
              <span className="text-xl font-bold text-navy sm:hidden">C.</span>
            </div>

            {/* Navigation Tabs */}
            <nav className="flex-1 overflow-x-auto" aria-label="Navegação principal">
              <div className="flex gap-1 min-w-max pb-1">
                {links.map(({ to, label, icon: Icon }) => (
                  <NavLink
                    key={to}
                    to={to}
                    className={({ isActive }) =>
                      cn(
                        "flex items-center gap-2 h-12 px-4 rounded-xl text-sm font-medium transition-all whitespace-nowrap",
                        isActive
                          ? "bg-primary text-primary-foreground shadow-sm"
                          : "text-navy hover:bg-secondary hover:text-navy"
                      )
                    }
                  >
                    <Icon className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
                    {label}
                  </NavLink>
                ))}
              </div>
            </nav>

            {/* User Area */}
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {/* User Chip */}
              {usuario && (
                <div className="flex items-center gap-2 px-3 py-1.5 bg-secondary rounded-xl min-w-[48px]">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold text-sm">
                    {getInitials(usuario.nome)}
                  </div>
                  <div className="hidden sm:block text-left leading-tight">
                    <div className="text-sm font-medium text-navy">{usuario.nome}</div>
                    <div className="text-xs text-muted-foreground capitalize">
                      {usuario.tipo_perfil.toLowerCase()}
                    </div>
                  </div>
                </div>
              )}

              {/* Logout Button */}
              <Button
                variant="secondary"
                size="sm"
                className="h-10 min-w-[48px] gap-2 hidden sm:flex"
                onClick={handleLogout}
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Sair
              </Button>
              <Button
                variant="secondary"
                size="sm"
                className="h-10 min-w-[48px] sm:hidden"
                onClick={handleLogout}
                aria-label="Sair"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
              </Button>

              {/* SOS Emergency Button */}
              <a
                href="tel:192"
                className="flex h-10 min-w-[48px] items-center justify-center gap-2 rounded-xl bg-destructive px-4 text-destructive-foreground font-medium text-sm transition-colors hover:bg-destructive/90 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-destructive focus-visible:ring-offset-2"
                aria-label="Ligar para emergência 192"
              >
                <HeartHandshake className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">SOS</span>
                <span className="sm:hidden">192</span>
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 mx-auto max-w-6xl px-4 py-6 w-full">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-card border-t border-border py-4">
        <div className="mx-auto max-w-6xl px-4 text-center text-sm text-muted-foreground">
          <p className="font-medium text-navy">CliniRotina — Cuidado conectado</p>
          <p>© {new Date().getFullYear()} CliniRotina</p>
        </div>
      </footer>
    </div>
  );
}