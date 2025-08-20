import { ReactNode, useState } from 'react';
import { Card } from '../ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';

export function Dock({ tabs }:{ tabs: { id: string; label: string; content: ReactNode }[] }) {
  const [tab, setTab] = useState(tabs[0]?.id ?? 'one');
  return (
    <Card className="flex h-full flex-col">
      <div className="border-b p-2">
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList>
            {tabs.map(t => <TabsTrigger key={t.id} value={t.id}>{t.label}</TabsTrigger>)}
          </TabsList>
        </Tabs>
      </div>
      <div className="min-h-0 grow overflow-auto p-3">
        {tabs.map(t => <TabsContent key={t.id} value={t.id} className="m-0">{t.content}</TabsContent>)}
      </div>
    </Card>
  );
}
export default Dock;
