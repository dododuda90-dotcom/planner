import { useState } from "react";
import { Link } from "wouter";
import { useListShifts } from "@workspace/api-client-react";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, Ship, Calendar, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function Shifts() {
  const [tab, setTab] = useState<"planned" | "completed">("planned");
  const { data: shifts, isLoading } = useListShifts({ status: tab });

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-serif font-bold text-foreground">Logbook</h1>
          <p className="text-muted-foreground mt-1 text-sm font-mono uppercase tracking-wider">Record & track your rotations</p>
        </div>
        <Button asChild className="gap-2 shadow-sm font-bold tracking-wide uppercase">
          <Link href="/shifts/new">
            <Plus size={16} /> New Shift
          </Link>
        </Button>
      </div>

      <Tabs value={tab} onValueChange={(v) => setTab(v as any)} className="w-full">
        <TabsList className="grid w-full max-w-[400px] grid-cols-2 bg-secondary/50 p-1 border border-border">
          <TabsTrigger value="planned" className="font-mono text-xs uppercase tracking-widest data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Planned</TabsTrigger>
          <TabsTrigger value="completed" className="font-mono text-xs uppercase tracking-widest data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Completed</TabsTrigger>
        </TabsList>
        
        <div className="mt-8">
          {isLoading ? (
            <div className="flex py-20 items-center justify-center">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : shifts?.length === 0 ? (
            <div className="text-center py-20 bg-card/50 rounded-xl border border-dashed border-border">
              <div className="w-16 h-16 rounded-full bg-secondary/50 flex items-center justify-center mx-auto mb-4">
                <Ship className="w-8 h-8 text-muted-foreground opacity-50" />
              </div>
              <p className="text-muted-foreground font-mono">No {tab} shifts found.</p>
              {tab === 'planned' && (
                <Link href="/shifts/new" className="inline-block mt-4 text-primary hover:underline text-sm font-bold uppercase tracking-wide">
                  Draft your next rotation
                </Link>
              )}
            </div>
          ) : (
            <div className="grid gap-4">
              {shifts?.map((shift) => (
                <Link key={shift.id} href={`/shifts/${shift.id}`}>
                  <Card className="hover:border-primary/50 hover:bg-secondary/20 transition-all cursor-pointer bg-card border-card-border shadow-sm group">
                    <CardContent className="p-5 md:p-6 flex flex-col md:flex-row gap-6 md:items-center justify-between">
                      <div className="flex items-center gap-5">
                        <div className="w-14 h-14 rounded-md bg-secondary border border-border flex items-center justify-center flex-shrink-0 group-hover:bg-primary/10 transition-colors">
                          <Ship className="text-primary w-7 h-7" />
                        </div>
                        <div>
                          <h3 className="font-bold text-xl font-serif">{shift.vesselName}</h3>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1.5 font-mono">
                            <Calendar size={12} className="text-primary/70" /> 
                            <span>{formatDate(shift.startDate)} — {formatDate(shift.endDate)}</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-6 text-sm flex-wrap md:flex-nowrap bg-secondary/30 md:bg-transparent p-3 md:p-0 rounded-md">
                        <div className="flex flex-col items-end">
                          <span className="text-muted-foreground text-[10px] uppercase tracking-wider mb-0.5">Duration</span>
                          <span className="font-mono font-medium">{shift.totalDays}d</span>
                        </div>
                        <div className="flex flex-col items-end">
                          <span className="text-muted-foreground text-[10px] uppercase tracking-wider mb-0.5">Travel</span>
                          <span className="font-mono font-medium">{shift.travelDays}d</span>
                        </div>
                        <div className="flex flex-col items-end min-w-[80px]">
                          <span className="text-muted-foreground text-[10px] uppercase tracking-wider mb-0.5">Earnings</span>
                          <span className="font-mono font-bold text-primary">{formatCurrency(shift.earnings, shift.currency)}</span>
                        </div>
                        <Badge variant={shift.status === 'completed' ? 'default' : 'secondary'} className="ml-2 font-mono text-[10px] uppercase tracking-widest px-2 py-1">
                          {shift.status}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      </Tabs>
    </div>
  );
}