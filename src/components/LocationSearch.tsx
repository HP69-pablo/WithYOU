import { useEffect, useMemo, useState } from "react";
import { Check, ChevronsUpDown, MapPin } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { getAllWilayaSectors } from "@/lib/sharedSectorsService";

type Catalog = { wilaya: string; sectors: string[] }[];

function useCatalog() {
  const [catalog, setCatalog] = useState<Catalog>([]);
  useEffect(() => {
    let cancelled = false;
    getAllWilayaSectors().then((c) => { if (!cancelled) setCatalog(c); });
    return () => { cancelled = true; };
  }, []);
  return catalog;
}

/**
 * Single searchbar for picking a (wilaya, sector) pair.
 * Selecting a sector sets both; selecting a wilaya-only row sets wilaya with empty sector.
 */
export function LocationSearch({
  wilaya,
  sector,
  onChange,
  placeholder,
  className,
}: {
  wilaya: string;
  sector: string;
  onChange: (next: { wilaya: string; sector: string }) => void;
  placeholder?: string;
  className?: string;
}) {
  const catalog = useCatalog();
  const [open, setOpen] = useState(false);

  const items = useMemo(() => {
    // Bold = wilaya (always), small = commune (or "Wilaya only" for wilaya-level rows).
    const out: { value: string; wilaya: string; sector: string; label: string; hint: string }[] = [];
    for (const { wilaya: w, sectors } of catalog) {
      out.push({ value: `w:${w}`, wilaya: w, sector: "", label: w, hint: "Wilaya" });
      for (const s of sectors) {
        out.push({ value: `s:${w}:${s}`, wilaya: w, sector: s, label: w, hint: s });
      }
    }
    return out;
  }, [catalog]);

  const display = wilaya
    ? sector ? `${sector} — ${wilaya}` : wilaya
    : (placeholder || "Search wilaya or commune…");

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn("w-full h-12 rounded-xl justify-between font-normal text-base", !wilaya && "text-muted-foreground", className)}
        >
          <span className="flex items-center gap-2 truncate">
            <MapPin size={16} className="shrink-0 opacity-60" />
            <span className="truncate">{display}</span>
          </span>
          <ChevronsUpDown size={16} className="shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
        <Command>
          <CommandInput placeholder={placeholder || "Search wilaya or commune…"} />
          <CommandList>
            <CommandEmpty>No match.</CommandEmpty>
            <CommandGroup>
              {items.map((it) => (
                <CommandItem
                  key={it.value}
                  value={`${it.label} ${it.hint}`}
                  onSelect={() => {
                    onChange({ wilaya: it.wilaya, sector: it.sector });
                    setOpen(false);
                  }}
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      wilaya === it.wilaya && sector === it.sector ? "opacity-100" : "opacity-0"
                    )}
                  />
                  <div className="flex flex-col">
                    <span className="text-sm">{it.label}</span>
                    <span className="text-[10px] text-muted-foreground">{it.hint}</span>
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

/**
 * Wilaya-only searchable picker (for admin coverage zone).
 */
export function WilayaSearch({
  value,
  onChange,
  placeholder,
}: { value: string; onChange: (w: string) => void; placeholder?: string }) {
  const catalog = useCatalog();
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          className={cn("w-full h-11 rounded-xl justify-between font-normal", !value && "text-muted-foreground")}
        >
          <span className="truncate">{value || placeholder || "Search wilaya…"}</span>
          <ChevronsUpDown size={16} className="opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
        <Command>
          <CommandInput placeholder={placeholder || "Search wilaya…"} />
          <CommandList>
            <CommandEmpty>No match.</CommandEmpty>
            <CommandGroup>
              {catalog.map((w) => (
                <CommandItem
                  key={w.wilaya}
                  value={w.wilaya}
                  onSelect={() => { onChange(w.wilaya); setOpen(false); }}
                >
                  <Check className={cn("mr-2 h-4 w-4", value === w.wilaya ? "opacity-100" : "opacity-0")} />
                  {w.wilaya}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

/**
 * Single-select commune picker for a given wilaya.
 * Sources options from the merged static + Firestore catalog so newly
 * added communes (from the database) appear automatically.
 */
export function CommuneSearch({
  wilaya,
  value,
  onChange,
  placeholder,
}: { wilaya: string; value: string; onChange: (s: string) => void; placeholder?: string }) {
  const catalog = useCatalog();
  const [open, setOpen] = useState(false);
  const sectors = useMemo(
    () => catalog.find((c) => c.wilaya === wilaya)?.sectors ?? [],
    [catalog, wilaya]
  );

  if (!wilaya) {
    return (
      <Button variant="outline" disabled className="w-full h-11 rounded-xl justify-between font-normal text-muted-foreground">
        <span className="truncate">{placeholder || "Select a wilaya first"}</span>
      </Button>
    );
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          className={cn("w-full h-11 rounded-xl justify-between font-normal", !value && "text-muted-foreground")}
        >
          <span className="flex items-center gap-2 truncate">
            <MapPin size={16} className="shrink-0 opacity-60" />
            <span className="truncate">{value || placeholder || "Search commune…"}</span>
          </span>
          <ChevronsUpDown size={16} className="opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
        <Command>
          <CommandInput placeholder={placeholder || "Search commune…"} />
          <CommandList>
            <CommandEmpty>
              {sectors.length === 0 ? "No communes available." : "No match."}
            </CommandEmpty>
            <CommandGroup>
              {sectors.map((s) => (
                <CommandItem
                  key={s}
                  value={s}
                  onSelect={() => { onChange(s); setOpen(false); }}
                >
                  <Check className={cn("mr-2 h-4 w-4", value === s ? "opacity-100" : "opacity-0")} />
                  {s}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

/**
 * Multi-select sector list for a given wilaya, with a built-in search filter.
 * No custom add — values come from the catalog only.
 */
export function SectorMultiSearch({
  wilaya,
  values,
  onChange,
  placeholder,
}: { wilaya: string; values: string[]; onChange: (next: string[]) => void; placeholder?: string }) {
  const catalog = useCatalog();
  const [open, setOpen] = useState(false);
  const sectors = useMemo(
    () => catalog.find((c) => c.wilaya === wilaya)?.sectors ?? [],
    [catalog, wilaya]
  );

  const toggle = (s: string) => {
    onChange(values.includes(s) ? values.filter((x) => x !== s) : [...values, s]);
  };

  if (!wilaya) return null;

  const label =
    values.length === 0
      ? placeholder || "Select communes…"
      : values.length === 1
      ? values[0]
      : `${values.length} communes selected`;

  return (
    <div className="space-y-2">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            className={cn("w-full h-11 rounded-xl justify-between font-normal", values.length === 0 && "text-muted-foreground")}
          >
            <span className="truncate">{label}</span>
            <ChevronsUpDown size={16} className="opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
          <Command>
            <CommandInput placeholder={placeholder || "Search communes…"} />
            <CommandList>
              <CommandEmpty>
                {sectors.length === 0 ? "No communes available." : "No match."}
              </CommandEmpty>
              <CommandGroup>
                {sectors.map((s) => {
                  const active = values.includes(s);
                  return (
                    <CommandItem
                      key={s}
                      value={s}
                      onSelect={() => toggle(s)}
                    >
                      <Check className={cn("mr-2 h-4 w-4", active ? "opacity-100" : "opacity-0")} />
                      {s}
                    </CommandItem>
                  );
                })}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>

      {values.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {values.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => toggle(s)}
              className="text-[10px] px-2 py-1 rounded-full bg-primary/10 text-primary hover:bg-primary/20"
            >
              {s} ✕
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

