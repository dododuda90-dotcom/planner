import { useGetDashboard, useGetEarningsSummary, useListShifts } from "@workspace/api-client-react";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { Ship, Calendar, DollarSign, MapPin, Loader2, ArrowRight } from "lucide-react";
import { Link } from "wouter";

export default function Dashboard() {
  const { data: dashboard, isLoading: dashLoading } = useGetDashboard();
  const { data: earnings, isLoading: earnLoading } = useGetEarningsSummary();
  const { data: completedShifts, isLoading: shiftsLoading } = useListShifts({ status: "completed" });

  if (dashLoading || earnLoading || shiftsLoading) {
    return (
      <div className="flex h-full min-h-[50vh] items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!dashboard) return null;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl md:text-4xl font-serif font-bold text-foreground">Overview</h1>
          <p className="text-muted-foreground mt-1 text-sm font-mono uppercase tracking-wider">Welcome back to the rig</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-card border-card-border shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <DollarSign size={16} className="text-primary" /> Total Earnings
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary font-mono">{formatCurrency(dashboard.totalEarnings, dashboard.currency)}</div>
            <p className="text-xs text-muted-foreground mt-1">Lifetime</p>
          </CardContent>
        </Card>
        
        <Card className="bg-card border-card-border shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Calendar size={16} className="text-primary" /> Days Offshore
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono text-foreground">{dashboard.totalDaysOffshore}</div>
            <p className="text-xs text-muted-foreground mt-1">Total work days</p>
          </CardContent>
        </Card>

        <Card className="bg-card border-card-border shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <MapPin size={16} className="text-primary" /> Travel Days
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono text-foreground">{dashboard.totalTravelDays}</div>
            <p className="text-xs text-muted-foreground mt-1">In transit</p>
          </CardContent>
        </Card>

        <Card className="bg-card border-card-border shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Ship size={16} className="text-primary" /> Rotations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono text-foreground">{dashboard.completedShifts}</div>
            <p className="text-xs text-muted-foreground mt-1">{dashboard.plannedShifts} planned</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <Card className="bg-card border-card-border shadow-md">
            <CardHeader>
              <CardTitle className="font-serif text-xl">Earnings History</CardTitle>
            </CardHeader>
            <CardContent className="h-80">
              {earnings && earnings.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={earnings} margin={{ top: 10, right: 10, left: 10, bottom: 20 }}>
                    <XAxis 
                      dataKey={(d) => `${d.month}/${d.year}`} 
                      tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12, fontFamily: 'var(--font-mono)' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis 
                      tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12, fontFamily: 'var(--font-mono)' }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(val) => `$${val/1000}k`}
                    />
                    <Tooltip 
                      cursor={{ fill: 'hsl(var(--secondary))' }}
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '4px', fontFamily: 'var(--font-mono)' }}
                      formatter={(value: number) => [`$${value.toLocaleString()}`, "Earnings"]}
                      labelFormatter={(label) => `Month: ${label}`}
                    />
                    <Bar dataKey="earnings" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} maxBarSize={50} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center text-muted-foreground text-sm font-mono">No data available</div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="bg-card border-card-border shadow-md h-full flex flex-col">
            <CardHeader>
              <CardTitle className="font-serif text-xl">Upcoming Shift</CardTitle>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col justify-center">
              {dashboard.upcomingShift ? (
                <div className="space-y-6">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-md bg-secondary border border-border flex items-center justify-center shadow-inner">
                      <Ship className="text-primary w-7 h-7" />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg font-serif">{dashboard.upcomingShift.vesselName}</h3>
                      <p className="text-xs uppercase tracking-wider text-muted-foreground font-mono mt-1">{dashboard.upcomingShift.status}</p>
                    </div>
                  </div>
                  
                  <div className="pt-4 border-t border-border grid grid-cols-2 gap-4">
                    <div className="bg-secondary/30 p-3 rounded border border-border">
                      <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">Embark</p>
                      <p className="font-mono text-sm font-medium text-foreground">{formatDate(dashboard.upcomingShift.startDate)}</p>
                    </div>
                    <div className="bg-secondary/30 p-3 rounded border border-border">
                      <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">Disembark</p>
                      <p className="font-mono text-sm font-medium text-foreground">{formatDate(dashboard.upcomingShift.endDate)}</p>
                    </div>
                  </div>
                  
                  <Link href={`/shifts/${dashboard.upcomingShift.id}`} className="mt-4 flex items-center justify-center w-full bg-primary hover:bg-primary/90 text-primary-foreground py-3 rounded-md text-sm font-bold tracking-wide uppercase transition-colors shadow-sm">
                    View Shift Details
                  </Link>
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="w-16 h-16 rounded-full bg-secondary/50 flex items-center justify-center mx-auto mb-4 border border-border border-dashed">
                    <Ship className="text-muted-foreground opacity-50" />
                  </div>
                  <p className="text-muted-foreground text-sm mb-4 font-mono">No rotations scheduled.</p>
                  <Link href="/shifts/new" className="text-primary hover:text-primary/80 hover:underline text-sm font-bold uppercase tracking-wide">
                    + Draft new shift
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="bg-card border-card-border shadow-md">
            <CardHeader className="pb-4">
              <div className="flex justify-between items-center">
                <CardTitle className="font-serif text-xl">Recent Rotations</CardTitle>
                <Link href="/shifts?tab=completed" className="text-primary hover:text-primary/80 text-xs font-bold uppercase tracking-widest flex items-center gap-1">
                  View All <ArrowRight size={12} />
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              {completedShifts && completedShifts.length > 0 ? (
                <div className="space-y-3">
                  {completedShifts.slice(0, 3).map((shift) => (
                    <Link key={shift.id} href={`/shifts/${shift.id}`} className="flex items-center justify-between p-3 rounded border border-border bg-secondary/10 hover:bg-secondary/30 transition-colors group">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded bg-background flex items-center justify-center border border-border">
                          <Ship size={14} className="text-muted-foreground group-hover:text-primary transition-colors" />
                        </div>
                        <div>
                          <p className="font-bold text-sm font-serif">{shift.vesselName}</p>
                          <p className="text-[10px] text-muted-foreground font-mono">{formatDate(shift.endDate)}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-mono text-sm font-bold text-foreground">{formatCurrency(shift.earnings, shift.currency)}</p>
                        <p className="text-[10px] text-muted-foreground font-mono">{shift.totalDays} days</p>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6 text-sm text-muted-foreground font-mono">No recent rotations found</div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}