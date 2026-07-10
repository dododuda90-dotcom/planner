import { useRoute, useLocation } from "wouter";
import { useGetShift, useUpdateShift, useDeleteShift, useListTravelDays, useAddTravelDay, useDeleteTravelDay, getGetShiftQueryKey, getListShiftsQueryKey, getListTravelDaysQueryKey, getGetDashboardQueryKey, getGetEarningsSummaryQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plane, Calendar, Ship, Trash, Plus, Pencil, ArrowLeft, Loader2, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

export default function ShiftDetail() {
  const [, params] = useRoute("/shifts/:id");
  const id = Number(params?.id);
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: shift, isLoading: shiftLoading } = useGetShift(id, { query: { enabled: !!id, queryKey: getGetShiftQueryKey(id) } });
  const { data: travelDays, isLoading: travelLoading } = useListTravelDays(id, { query: { enabled: !!id, queryKey: getListTravelDaysQueryKey(id) } });

  const updateShift = useUpdateShift();
  const deleteShift = useDeleteShift();
  const addTravelDay = useAddTravelDay();
  const removeTravelDay = useDeleteTravelDay();

  const [newTravelDate, setNewTravelDate] = useState("");
  const [newTravelDir, setNewTravelDir] = useState<"departure" | "arrival" | "transit">("departure");
  const [isEditing, setIsEditing] = useState(false);
  const [editStatus, setEditStatus] = useState<"planned" | "completed">("planned");

  if (shiftLoading || travelLoading) {
    return (
      <div className="flex py-32 items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }
  
  if (!shift) return <div className="text-center py-20 text-muted-foreground font-mono">Shift not found</div>;

  const invalidateGlobalData = () => {
    queryClient.invalidateQueries({ queryKey: getGetDashboardQueryKey() });
    queryClient.invalidateQueries({ queryKey: getGetEarningsSummaryQueryKey() });
  };

  const handleUpdateStatus = () => {
    updateShift.mutate({ id, data: { status: editStatus } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetShiftQueryKey(id) });
        queryClient.invalidateQueries({ queryKey: getListShiftsQueryKey() });
        invalidateGlobalData();
        setIsEditing(false);
        toast({ title: "Status updated", description: `Rotation marked as ${editStatus}.` });
      }
    });
  };

  const handleDelete = () => {
    if (confirm("Are you sure you want to delete this shift? This will recalculate your earnings.")) {
      deleteShift.mutate({ id }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListShiftsQueryKey() });
          invalidateGlobalData();
          setLocation("/shifts");
          toast({ title: "Shift deleted", description: "The rotation has been removed from your logbook." });
        }
      });
    }
  };

  const handleAddTravel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTravelDate) return;
    addTravelDay.mutate({ id, data: { date: newTravelDate, direction: newTravelDir } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListTravelDaysQueryKey(id) });
        queryClient.invalidateQueries({ queryKey: getGetShiftQueryKey(id) });
        invalidateGlobalData();
        setNewTravelDate("");
        toast({ title: "Travel added", description: "Itinerary updated. Earnings recalculated." });
      }
    });
  };

  const handleRemoveTravel = (travelId: number) => {
    removeTravelDay.mutate({ id, travelDayId: travelId }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListTravelDaysQueryKey(id) });
        queryClient.invalidateQueries({ queryKey: getGetShiftQueryKey(id) });
        invalidateGlobalData();
        toast({ title: "Travel removed", description: "Itinerary updated. Earnings recalculated." });
      }
    });
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto animate-in fade-in duration-300">
      <div className="flex flex-col md:flex-row md:items-center gap-4 border-b border-border pb-6">
        <div className="flex items-center gap-4 flex-1">
          <Button variant="outline" onClick={() => setLocation("/shifts")} size="icon" className="h-10 w-10 shrink-0 border-border">
            <ArrowLeft size={18} />
          </Button>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded bg-primary/10 flex items-center justify-center border border-primary/20">
              <Ship className="text-primary w-6 h-6" />
            </div>
            <div>
              <h1 className="text-3xl font-serif font-bold text-foreground leading-tight">{shift.vesselName}</h1>
              <p className="text-muted-foreground text-xs font-mono tracking-wider uppercase mt-1">Logbook Entry #{shift.id}</p>
            </div>
          </div>
        </div>
        
        <div className="flex gap-3">
          {isEditing ? (
            <div className="flex gap-2 bg-secondary/50 p-1.5 rounded-md border border-border">
              <Select value={editStatus} onValueChange={(v: any) => setEditStatus(v)}>
                <SelectTrigger className="w-[140px] h-9 font-mono text-xs uppercase tracking-wider"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="planned" className="font-mono text-xs">Planned</SelectItem>
                  <SelectItem value="completed" className="font-mono text-xs">Completed</SelectItem>
                </SelectContent>
              </Select>
              <Button size="sm" onClick={handleUpdateStatus} disabled={updateShift.isPending} className="h-9 px-4 font-bold tracking-wide">Save</Button>
              <Button size="sm" variant="ghost" onClick={() => setIsEditing(false)} className="h-9 px-3">Cancel</Button>
            </div>
          ) : (
            <Badge 
              variant={shift.status === 'completed' ? 'default' : 'secondary'} 
              className="text-xs uppercase tracking-widest font-mono cursor-pointer hover:opacity-80 py-1.5 px-3 h-9" 
              onClick={() => { setIsEditing(true); setEditStatus(shift.status); }}
            >
              {shift.status} <Pencil size={12} className="ml-2 opacity-50" />
            </Badge>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-8">
          <Card className="bg-card shadow-md border-card-border overflow-hidden">
            <CardHeader className="bg-secondary/20 border-b border-border pb-4">
              <CardTitle className="font-serif text-xl flex items-center gap-2">
                <Calendar size={18} className="text-primary" /> Shift Parameters
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="grid grid-cols-2 divide-x divide-border border-b border-border">
                <div className="p-6">
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-mono mb-2">Embark</p>
                  <p className="font-mono text-lg font-medium">{formatDate(shift.startDate)}</p>
                </div>
                <div className="p-6">
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-mono mb-2">Disembark</p>
                  <p className="font-mono text-lg font-medium">{formatDate(shift.endDate)}</p>
                </div>
              </div>
              
              <div className="grid grid-cols-3 divide-x divide-border bg-card">
                <div className="p-6 text-center">
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-mono mb-2">Duration</p>
                  <p className="font-mono font-bold text-3xl text-foreground">{shift.totalDays}<span className="text-sm font-normal text-muted-foreground ml-1">d</span></p>
                </div>
                <div className="p-6 text-center bg-primary/5">
                  <p className="text-[10px] uppercase tracking-wider text-primary font-mono mb-2">On Board</p>
                  <p className="font-mono font-bold text-3xl text-primary">{shift.workDays}<span className="text-sm font-normal opacity-70 ml-1">d</span></p>
                </div>
                <div className="p-6 text-center bg-secondary/30">
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-mono mb-2">Transit</p>
                  <p className="font-mono font-bold text-3xl text-foreground">{shift.travelDays}<span className="text-sm font-normal text-muted-foreground ml-1">d</span></p>
                </div>
              </div>

              {shift.notes && (
                <div className="p-6 border-t border-border bg-secondary/10">
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-mono mb-3">Logbook Notes</p>
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{shift.notes}</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="bg-card shadow-md border-card-border">
            <CardHeader className="border-b border-border pb-4">
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle className="font-serif text-xl flex items-center gap-2"><Plane size={18} className="text-primary" /> Itinerary</CardTitle>
                  <CardDescription className="mt-1 font-mono text-xs">Transit days calculate at 0.5x day rate</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <form onSubmit={handleAddTravel} className="flex flex-col sm:flex-row gap-4 mb-8 bg-secondary/20 p-4 rounded-lg border border-border">
                <div className="space-y-1.5 flex-1">
                  <Label className="text-[10px] uppercase tracking-wider font-mono">Date</Label>
                  <Input type="date" value={newTravelDate} onChange={e => setNewTravelDate(e.target.value)} required className="h-10 font-mono" />
                </div>
                <div className="space-y-1.5 flex-1">
                  <Label className="text-[10px] uppercase tracking-wider font-mono">Leg</Label>
                  <Select value={newTravelDir} onValueChange={(v: any) => setNewTravelDir(v)}>
                    <SelectTrigger className="h-10 font-mono text-sm"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="departure" className="font-mono text-sm">Departure (To Rig)</SelectItem>
                      <SelectItem value="arrival" className="font-mono text-sm">Arrival (To Home)</SelectItem>
                      <SelectItem value="transit" className="font-mono text-sm">Transit (Between)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button type="submit" disabled={addTravelDay.isPending} className="h-10 self-end px-6 font-bold tracking-wide"><Plus size={16} className="mr-2" /> Log</Button>
              </form>

              <div className="space-y-3">
                {travelDays?.length === 0 ? (
                  <div className="text-center py-10 border border-dashed border-border rounded-lg bg-secondary/10">
                    <MapPin className="mx-auto h-8 w-8 text-muted-foreground opacity-30 mb-3" />
                    <p className="text-sm text-muted-foreground font-mono">No transit days recorded.</p>
                  </div>
                ) : (
                  travelDays?.map(td => (
                    <div key={td.id} className="flex items-center justify-between p-4 rounded-md border border-border bg-card hover:bg-secondary/20 transition-colors shadow-sm">
                      <div className="flex gap-5 items-center">
                        <Badge variant="outline" className={`uppercase text-[10px] tracking-widest w-28 justify-center py-1 ${td.direction === 'departure' ? 'border-primary/50 text-primary' : td.direction === 'arrival' ? 'border-chart-4/50 text-chart-4' : ''}`}>
                          {td.direction}
                        </Badge>
                        <span className="font-mono text-sm font-medium">{formatDate(td.date)}</span>
                      </div>
                      <Button variant="ghost" size="icon" onClick={() => handleRemoveTravel(td.id)} disabled={removeTravelDay.isPending} className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 h-8 w-8">
                        <Trash size={14} />
                      </Button>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="bg-card shadow-lg border-primary/20 relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent pointer-events-none" />
            <CardHeader className="relative z-10 pb-2">
              <CardTitle className="font-serif text-lg text-primary">Calculation</CardTitle>
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="text-4xl md:text-5xl font-bold font-mono tracking-tighter mb-8 text-foreground drop-shadow-sm">
                {formatCurrency(shift.earnings, shift.currency)}
              </div>
              <div className="space-y-4 text-sm font-mono border-t border-border/50 pt-6">
                <div className="flex justify-between items-center text-muted-foreground">
                  <span className="uppercase text-[10px] tracking-widest">Base Rate</span>
                  <span className="text-foreground">{formatCurrency(shift.dayRate || 0, shift.currency)}/d</span>
                </div>
                <div className="flex justify-between items-center text-muted-foreground">
                  <span className="uppercase text-[10px] tracking-widest">Rig ({shift.workDays}d × 1.0)</span>
                  <span className="text-foreground">{formatCurrency(shift.workDays * (shift.dayRate || 0), shift.currency)}</span>
                </div>
                <div className="flex justify-between items-center text-muted-foreground">
                  <span className="uppercase text-[10px] tracking-widest">Transit ({shift.travelDays}d × 0.5)</span>
                  <span className="text-foreground">{formatCurrency(shift.travelDays * (shift.dayRate || 0) * 0.5, shift.currency)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-destructive/20 bg-destructive/5 shadow-sm">
            <CardContent className="p-6">
              <div className="mb-4">
                <h4 className="text-destructive text-sm font-bold uppercase tracking-wider mb-1">Danger Zone</h4>
                <p className="text-xs text-muted-foreground font-mono">This action cannot be undone.</p>
              </div>
              <Button variant="destructive" className="w-full gap-2 font-bold tracking-wide uppercase h-11" onClick={handleDelete} disabled={deleteShift.isPending}>
                <Trash size={16} /> Delete Record
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}