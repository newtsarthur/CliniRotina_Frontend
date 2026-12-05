import { useEffect, useState } from "react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getVinculos, type Vinculo } from "@/services/api";
import { User, ChevronDown } from "lucide-react";

/** Lista de idosos vinculados ao cuidador logado. */
export function useIdososVinculados(ativo: boolean) {
  const [vinculos, setVinculos] = useState<Vinculo[]>([]);
  useEffect(() => {
    if (ativo) getVinculos().then(setVinculos).catch(() => setVinculos([]));
  }, [ativo]);
  return vinculos;
}

interface SeletorIdosoProps {
  vinculos: Vinculo[];
  value: string | undefined;
  onChange: (id: string) => void;
  disabled?: boolean;
}

export function SeletorIdoso({ vinculos, value, onChange, disabled }: SeletorIdosoProps) {
  return (
    <Select value={value} onValueChange={onChange} disabled={disabled}>
      <SelectTrigger className="h-12">
        <SelectValue placeholder="Selecione o idoso" />
      </SelectTrigger>
      <SelectContent>
        {vinculos.map((v) => (
          <SelectItem key={v.id_idoso} value={v.id_idoso}>
            {v.nome_idoso}
            {v.parentesco ? ` (${v.parentesco})` : ""}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

interface SeletorIdosoChipProps {
  vinculos: Vinculo[];
  value: string | undefined;
  onChange: (id: string) => void;
  disabled?: boolean;
}

/** Chip "Acompanhando: <nome>" para uso no topo de páginas do cuidador */
export function SeletorIdosoChip({ vinculos, value, onChange, disabled }: SeletorIdosoChipProps) {
  const selected = vinculos.find((v) => v.id_idoso === value);

  if (!selected && vinculos.length > 0) {
    // If no selection but there are vinculados, show the first one as default
    return (
      <div className="flex items-center gap-2 px-3 py-2 bg-secondary rounded-xl min-w-[48px] animate-fade-in">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold text-sm">
          {selected?.nome_idoso ? selected.nome_idoso.split(" ")[0][0].toUpperCase() : "?"}
        </div>
        <div className="hidden sm:block text-left leading-tight">
          <div className="text-sm font-medium text-navy">Acompanhando: {selected?.nome_idoso || vinculos[0].nome_idoso}</div>
        </div>
        <Select value={value} onValueChange={onChange} disabled={disabled}>
          <SelectTrigger className="h-10 min-w-[44px] bg-transparent border-none shadow-none hover:bg-primary/10">
            <SelectValue placeholder="Selecione" className="text-sm" />
            <ChevronDown className="h-4 w-4 ml-1" />
          </SelectTrigger>
          <SelectContent>
            {vinculos.map((v) => (
              <SelectItem key={v.id_idoso} value={v.id_idoso}>
                {v.nome_idoso}
                {v.parentesco ? ` (${v.parentesco})` : ""}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 px-3 py-2 bg-secondary rounded-xl min-w-[48px] animate-fade-in">
      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold text-sm">
        {selected ? selected.nome_idoso.split(" ")[0][0].toUpperCase() : "?"}
      </div>
      <div className="hidden sm:block text-left leading-tight">
        <div className="text-sm font-medium text-navy">Acompanhando: {selected?.nome_idoso || "Selecione"}</div>
      </div>
      <Select value={value} onValueChange={onChange} disabled={disabled}>
        <SelectTrigger className="h-10 min-w-[44px] bg-transparent border-none shadow-none hover:bg-primary/10">
          <SelectValue placeholder="Selecione" className="text-sm" />
          <ChevronDown className="h-4 w-4 ml-1" />
        </SelectTrigger>
        <SelectContent>
          {vinculos.map((v) => (
            <SelectItem key={v.id_idoso} value={v.id_idoso}>
              {v.nome_idoso}
              {v.parentesco ? ` (${v.parentesco})` : ""}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
