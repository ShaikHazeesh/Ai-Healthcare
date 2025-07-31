'use client';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export function LanguageSelector() {
  return (
    <Select defaultValue="en">
      <SelectTrigger className="w-[180px]">
        <SelectValue placeholder="Select language" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="en">English</SelectItem>
        <SelectItem value="hi">Hindi (हिन्दी)</SelectItem>
        <SelectItem value="te">Telugu (తెలుగు)</SelectItem>
        <SelectItem value="ur">Urdu (اردو)</SelectItem>
        <SelectItem value="es">Spanish (Español)</SelectItem>
      </SelectContent>
    </Select>
  );
}
