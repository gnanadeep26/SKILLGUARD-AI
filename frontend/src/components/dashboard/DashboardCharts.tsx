import React from "react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

const attendanceData = [
  {name:"Week 1",actual:28,expected:30},
  {name:"Week 2",actual:32,expected:30},
  {name:"Week 3",actual:25,expected:30},
  {name:"Week 4",actual:29,expected:30}
];
const infraData = [{name:"Available",value:35},{name:"Needs attention",value:2}];
const COLORS = ["#10b981","#64748b"];

export interface DashboardChartsProps { centreName: string }
export default function DashboardCharts({centreName}: DashboardChartsProps) {
  return <div className="grid gap-6">
    <section className="bg-card p-6 rounded-xl border border-border">
      <h3 className="text-lg font-bold mb-4">Attendance Trend — {centreName}</h3>
      <ResponsiveContainer width="100%" height={280}>
        <AreaChart data={attendanceData}>
          <XAxis dataKey="name"/><YAxis/><Tooltip/><Legend/>
          <Area dataKey="actual" name="Actual" stroke="#0d9488" fill="#0d9488" fillOpacity={0.25} type="monotone"/>
          <Area dataKey="expected" name="Expected" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.2} type="monotone"/>
        </AreaChart>
      </ResponsiveContainer>
      <p className="mt-2 text-xs text-muted">Illustrative sample chart data.</p>
    </section>
    <section className="bg-card p-6 rounded-xl border border-border">
      <h3 className="text-lg font-bold mb-4">Infrastructure Compliance</h3>
      <ResponsiveContainer width="100%" height={260}>
        <PieChart>
          <Pie data={infraData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={85} label>
            {infraData.map((entry,index)=><Cell key={entry.name} fill={COLORS[index % COLORS.length]}/>)}
          </Pie>
          <Tooltip/><Legend/>
        </PieChart>
      </ResponsiveContainer>
      <p className="mt-2 text-xs text-muted">Illustrative sample chart data.</p>
    </section>
  </div>;
}