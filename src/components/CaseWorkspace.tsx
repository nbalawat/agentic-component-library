import AppShell from './app-shell';
import ResizableSplit from './resizable-split';
import Dock from './dock';
import Toolbar from './toolbar';
import Breadcrumbs from './breadcrumbs';
import SearchInput from './search-input';
import FilterBar from './filter-bar';
import KPI from './kpi';
import { InlineEditText } from './inline-edit-text';
import { SuggestionList, type Suggestion } from './suggestion-list';
import EvidenceStack, { type Evidence } from './evidence-stack';
import SimpleTable from './simple-table';
import Pagination from './pagination';
import EmptyState from './empty-state';
import DecisionModal from './decision-modal';
import { useEffect, useState } from 'react';
import { Card } from '../ui/card';

import { useAgent } from '../agent/store';
import { AgentStatusBar } from './agent-status-bar';
import { AgentChat } from './agent-chat';
import { AwaitingInputPanel } from './awaiting-input-panel';
import { connectAgentEvents } from '../agent/adapter';

export default function CaseWorkspace() {
  const [q, setQ] = useState('');
  const [filters, setFilters] = useState<{key:string;label:string}[]>([{key:'risk:high',label:'Risk: High'}]);
  const [confirm, setConfirm] = useState<string|null>(null);

  const suggestions: Suggestion[] = [
    { id:'s1', title:'Place conditional approval with income proof', confidence:0.82, impact:'reduces risk' },
    { id:'s2', title:'Request updated bank statements', confidence:0.64 }
  ];
  const evidence: Evidence[] = [
    { id:'e1', kind:'pdf', title:'Income Statement Q2', excerpt:'…net income variance of 14%…' },
    { id:'e2', kind:'doc', title:'KYC Document', excerpt:'…address mismatch detected…' }
  ];
  const rows = [{ id:'T‑1001', amount: 125000, status:'Pending' }, { id:'T‑1002', amount: 98000, status:'Cleared' }];

  const agent = useAgent();
  useEffect(() => {
    agent.start('CASE-1234');
    const off = connectAgentEvents('/api/agent/stream');
    return off;
  }, []);

  return (
    <AppShell
      topbar={
        <div className="flex items-center justify-between px-4 py-2">
          <Breadcrumbs items={[{label:'Cases'},{label:'Loan #A-3412'}]} />
          <div className="w-80"><SearchInput value={q} onChange={setQ} /></div>
        </div>
      }
      sidebar={
        <div className="space-y-3 p-3">
          <KPI label="Risk Score" value="742" delta={-3} />
          <KPI label="Docs Collected" value="8/12" />
          <div className="text-sm">Assigned to: <InlineEditText value="Underwriter-07" onSave={()=>{}} /></div>
          <Card className="p-3 text-xs text-slate-500">Theme tips: set <code>data-theme="fraud|wealth|lending"</code> on <code>&lt;html&gt;</code>.</Card>
        </div>
      }
    >
      <div className="space-y-3">
        <Toolbar
          title="Loan Origination — Case A‑3412"
          extra={<FilterBar
            filters={filters}
            onRemove={(k)=>setFilters(fs=>fs.filter(f=>f.key!==k))}
            onClear={()=>setFilters([])}
          />}
        />
        <AgentStatusBar />
        <ResizableSplit
          left={
            <div className="space-y-3 p-3">
              <Card className="p-3">
                <div className="mb-2 text-sm font-medium text-slate-600">Agent Conversation</div>
                <AgentChat />
              </Card>
              <Card className="p-3">
                <div className="mb-2 text-sm font-medium text-slate-600">Suggestions</div>
                <SuggestionList
                  items={suggestions}
                  onAct={(id, action) => action === 'accept' ? setConfirm(id) : console.log(id, action)}
                  onInspect={(id)=>console.log('inspect', id)}
                />
                {!suggestions.length && <EmptyState title="No suggestions" hint="The agent will add suggestions as new signals arrive." />}
              </Card>
            </div>
          }
          right={
            <Dock tabs={[
              { id:'evidence', label:'Evidence', content:<div className="p-1"><EvidenceStack items={evidence} /></div> },
              { id:'transactions', label:'Transactions', content:(
                <div className="space-y-2 p-2">
                  <SimpleTable
                    columns={[{key:'id',header:'Txn Id'},{key:'amount',header:'Amount'},{key:'status',header:'Status'}] as any}
                    rows={rows}
                    rowKey={(r:any)=>r.id}
                  />
                  <Pagination page={1} pages={10} onPage={()=>{}} />
                </div>
              )},
            ]} />
          }
        />
      </div>

      <AwaitingInputPanel />
      <DecisionModal
        open={!!confirm}
        onClose={()=>setConfirm(null)}
        onConfirm={(why)=>console.log('confirm', confirm, why)}
        title="Accept suggestion?"
        confirmLabel="Accept"
      />
    </AppShell>
  );
}
