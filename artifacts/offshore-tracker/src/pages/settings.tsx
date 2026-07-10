import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useGetSettings, useUpdateSettings, getGetSettingsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { Settings as SettingsIcon, Wallet, Loader2 } from "lucide-react";

const settingsSchema = z.object({
  dayRate: z.coerce.number().min(0, "Day rate must be positive"),
  currency: z.enum(["EUR", "USD", "RON"]),
});

export default function Settings() {
  const { data: settings, isLoading } = useGetSettings();
  const updateSettings = useUpdateSettings();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof settingsSchema>>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      dayRate: 0,
      currency: "EUR",
    },
  });

  useEffect(() => {
    if (settings) {
      form.reset({
        dayRate: settings.dayRate,
        currency: settings.currency as any,
      });
    }
  }, [settings, form]);

  const onSubmit = (data: z.infer<typeof settingsSchema>) => {
    updateSettings.mutate({ data }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetSettingsQueryKey() });
        toast({ title: "Preferences saved", description: "Your default rates have been updated." });
      }
    });
  };

  if (isLoading) {
    return (
      <div className="flex py-32 items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl md:text-4xl font-serif font-bold text-foreground">Settings</h1>
        <p className="text-muted-foreground mt-1 text-sm font-mono uppercase tracking-wider">Configure your profile</p>
      </div>
      
      <Card className="bg-card shadow-md border-card-border overflow-hidden">
        <div className="h-2 bg-primary w-full" />
        <CardHeader className="pb-6">
          <CardTitle className="font-serif text-2xl flex items-center gap-2">
            <Wallet size={20} className="text-primary" /> Financial Defaults
          </CardTitle>
          <CardDescription className="text-sm font-mono leading-relaxed max-w-2xl mt-2">
            Set your standard compensation terms. These apply automatically when drafting new shifts. Past shifts retain the rates they were created with.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 bg-secondary/20 p-6 rounded-lg border border-border">
                <FormField
                  control={form.control}
                  name="dayRate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs uppercase tracking-wider font-mono text-muted-foreground">Standard Day Rate</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Input type="number" step="0.01" className="h-12 text-lg font-mono pl-4" {...field} />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="currency"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs uppercase tracking-wider font-mono text-muted-foreground">Base Currency</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger className="h-12 font-mono text-lg px-4">
                            <SelectValue placeholder="Select currency" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="EUR" className="font-mono text-base">EUR (€)</SelectItem>
                          <SelectItem value="USD" className="font-mono text-base">USD ($)</SelectItem>
                          <SelectItem value="RON" className="font-mono text-base">RON (lei)</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="flex justify-end pt-4">
                <Button type="submit" disabled={updateSettings.isPending} className="h-12 px-8 font-bold tracking-wide uppercase shadow-sm">
                  {updateSettings.isPending ? "Applying..." : "Save Configuration"}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>

      <div className="text-center py-8">
        <SettingsIcon className="w-8 h-8 mx-auto text-muted-foreground opacity-20 mb-2" />
        <p className="text-xs text-muted-foreground font-mono uppercase tracking-widest">Offshore Tracker Core System</p>
      </div>
    </div>
  );
}