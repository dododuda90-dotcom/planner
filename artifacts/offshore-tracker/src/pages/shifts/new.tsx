import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCreateShift, getListShiftsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Ship } from "lucide-react";

const shiftSchema = z.object({
  vesselName: z.string().min(1, "Vessel name is required"),
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().min(1, "End date is required"),
  status: z.enum(["planned", "completed"]),
  notes: z.string().optional(),
});

export default function NewShift() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const createShift = useCreateShift();

  const form = useForm<z.infer<typeof shiftSchema>>({
    resolver: zodResolver(shiftSchema),
    defaultValues: {
      vesselName: "",
      startDate: "",
      endDate: "",
      status: "planned",
      notes: "",
    },
  });

  const onSubmit = (data: z.infer<typeof shiftSchema>) => {
    createShift.mutate({ data }, {
      onSuccess: (res) => {
        queryClient.invalidateQueries({ queryKey: getListShiftsQueryKey() });
        setLocation(`/shifts/${res.id}`);
      }
    });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center gap-4 border-b border-border pb-6">
        <Button variant="outline" onClick={() => setLocation("/shifts")} size="icon" className="h-10 w-10 shrink-0 border-border">
          <ArrowLeft size={18} />
        </Button>
        <div>
          <h1 className="text-3xl font-serif font-bold text-foreground">Draft Rotation</h1>
          <p className="text-muted-foreground mt-1 text-xs font-mono uppercase tracking-wider">Log a new offshore period</p>
        </div>
      </div>

      <Card className="border-card-border shadow-md bg-card">
        <CardContent className="pt-8">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <FormField
                control={form.control}
                name="vesselName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs uppercase tracking-wider font-mono text-muted-foreground flex items-center gap-2">
                      <Ship size={14} className="text-primary" /> Vessel / Asset Name
                    </FormLabel>
                    <FormControl><Input placeholder="e.g. Deep Sea Explorer" className="h-12 text-lg font-serif" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-5 bg-secondary/20 rounded-lg border border-border">
                <FormField
                  control={form.control}
                  name="startDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs uppercase tracking-wider font-mono text-muted-foreground">Embark Date</FormLabel>
                      <FormControl><Input type="date" className="h-11 font-mono" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="endDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs uppercase tracking-wider font-mono text-muted-foreground">Disembark Date</FormLabel>
                      <FormControl><Input type="date" className="h-11 font-mono" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs uppercase tracking-wider font-mono text-muted-foreground">Rotation Status</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="h-11 font-mono">
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="planned">Planned (Upcoming)</SelectItem>
                        <SelectItem value="completed">Completed (Historical)</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs uppercase tracking-wider font-mono text-muted-foreground">Logbook Notes</FormLabel>
                    <FormControl><Textarea placeholder="Any particular details..." className="min-h-[120px] resize-none" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button type="submit" className="w-full h-12 font-bold tracking-wide uppercase shadow-sm" disabled={createShift.isPending}>
                {createShift.isPending ? "Logging..." : "Create Log Entry"}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}