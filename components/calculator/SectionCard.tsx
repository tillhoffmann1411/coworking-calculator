"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";

interface SectionCardProps {
  title: string;
  icon: LucideIcon;
  iconColor?: string;
  children: React.ReactNode;
}

export function SectionCard({
  title,
  icon: Icon,
  iconColor = "text-slate-600",
  children,
}: SectionCardProps) {
  return (
    <Card className="border-slate-200 shadow-sm bg-white">
      <CardHeader className="pb-3 pt-5 px-5">
        <CardTitle className="flex items-center gap-2.5 text-base font-semibold text-slate-800">
          <div className="p-1.5 rounded-md bg-slate-100">
            <Icon className={`h-4 w-4 ${iconColor}`} />
          </div>
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="px-5 pb-5">
        <div className="grid grid-cols-2 gap-x-4 gap-y-3">{children}</div>
      </CardContent>
    </Card>
  );
}
