'use client';

import { Badge, Card } from '@tremor/react';
import { useEffect, useState } from 'react';
import { SmallvilleRoutingResponse, getRouting } from '../../lib/smallville';

const ASPECT_LABELS: Record<string, string> = {
  memoryRanking: 'Memory Ranking',
  longTermPlanning: 'Long-Term Planning',
  shortTermPlanning: 'Short-Term Planning',
  activity: 'Activity',
  conversation: 'Conversation',
  reflection: 'Reflection'
};

export default function RoutingPanel() {
  const [routing, setRouting] = useState<SmallvilleRoutingResponse | null>(null);

  useEffect(() => {
    getRouting().then(setRouting);
  }, []);

  if (!routing) {
    return null;
  }

  const aspects = Object.entries(routing.aspectRouting);
  const agents = Object.entries(routing.agentEffectiveModels);

  return (
    <Card>
      <div className="space-y-4">
        <div>
          <p className="text-lg font-semibold text-slate-900">Model Routing</p>
          <p className="mt-1 text-sm text-slate-600">
            Per-aspect model assignments and effective model for each agent.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-sm font-semibold text-slate-900">Default Model</p>
          <Badge color="blue" className="mt-1">{routing.defaultModel || 'none'}</Badge>
        </div>

        {aspects.length > 0 && (
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-sm font-semibold text-slate-900">Aspect Routing</p>
            <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {aspects.map(([aspect, model]) => (
                <div
                  key={aspect}
                  className="flex items-center justify-between rounded-xl bg-white px-3 py-2"
                >
                  <span className="text-sm text-slate-700">
                    {ASPECT_LABELS[aspect] ?? aspect}
                  </span>
                  <Badge color="emerald">{model}</Badge>
                </div>
              ))}
            </div>
          </div>
        )}

        {agents.length > 0 && (
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-sm font-semibold text-slate-900">Agent Effective Models</p>
            <div className="mt-2 space-y-2">
              {agents.map(([name, model]) => {
                const hasOverride = name in routing.agentOverrides;
                return (
                  <div
                    key={name}
                    className="flex items-center justify-between rounded-xl bg-white px-3 py-2"
                  >
                    <span className="text-sm text-slate-700">{name}</span>
                    <div className="flex items-center gap-2">
                      <Badge color={hasOverride ? 'amber' : 'gray'}>{model}</Badge>
                      {hasOverride && (
                        <span className="text-xs text-amber-700">override</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
