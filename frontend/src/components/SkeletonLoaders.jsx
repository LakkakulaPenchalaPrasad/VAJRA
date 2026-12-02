import React from 'react';

export const WorkspaceSkeleton = () => (
  <div className="min-h-screen bg-[#FAFAFA] flex flex-col animate-pulse">
    <div className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-slate-200" />
        <div className="w-24 h-4 rounded bg-slate-200" />
      </div>
      <div className="flex items-center gap-3">
        <div className="w-20 h-8 rounded-lg bg-slate-200" />
        <div className="w-24 h-8 rounded-lg bg-slate-200" />
      </div>
    </div>

    <div className="w-full px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="h-28 bg-white border border-slate-200 rounded-xl p-6 flex items-center justify-between">
        <div className="space-y-2.5 w-1/2">
          <div className="h-5 w-48 bg-slate-200 rounded" />
          <div className="h-3.5 w-80 bg-slate-100 rounded" />
        </div>
        <div className="h-14 w-28 bg-slate-100 rounded-xl" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 h-80 bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <div className="h-4 w-32 bg-slate-200 rounded" />
          <div className="h-14 w-full bg-slate-100 rounded-xl" />
          <div className="h-14 w-full bg-slate-100 rounded-xl" />
          <div className="h-14 w-full bg-slate-100 rounded-xl" />
        </div>
        <div className="lg:col-span-8 space-y-4">
          <div className="h-28 bg-white border border-slate-200 rounded-xl" />
          <div className="h-24 bg-white border border-slate-200 rounded-xl" />
          <div className="h-24 bg-white border border-slate-200 rounded-xl" />
        </div>
      </div>
    </div>
  </div>
);

export const ScanHistorySkeleton = () => (
  <div className="space-y-2.5 animate-pulse">
    {[1, 2, 3, 4].map((i) => (
      <div
        key={i}
        className="p-3.5 rounded-xl border border-slate-200 bg-white flex items-center justify-between gap-3"
      >
        <div className="space-y-2 flex-1">
          <div className="h-3.5 w-3/4 bg-slate-200 rounded" />
          <div className="h-3 w-1/2 bg-slate-100 rounded" />
        </div>
        <div className="h-6 w-14 bg-slate-200 rounded-md shrink-0" />
      </div>
    ))}
  </div>
);

export const ScanResultsSkeleton = () => (
  <div className="space-y-4 animate-pulse">
    <div className="bg-white border border-slate-200 rounded-2xl p-6 flex items-center justify-between gap-4">
      <div className="space-y-2.5 flex-1">
        <div className="h-3 w-28 bg-slate-200 rounded" />
        <div className="h-5 w-64 bg-slate-200 rounded" />
        <div className="flex gap-2 pt-1">
          <div className="h-5 w-16 bg-slate-100 rounded" />
          <div className="h-5 w-16 bg-slate-100 rounded" />
          <div className="h-5 w-16 bg-slate-100 rounded" />
        </div>
      </div>
      <div className="h-16 w-24 bg-slate-200 rounded-2xl shrink-0" />
    </div>

    {[1, 2, 3].map((i) => (
      <div
        key={i}
        className="bg-white border border-slate-200 rounded-xl p-5 flex items-center justify-between gap-4"
      >
        <div className="flex items-start gap-3.5 flex-1">
          <div className="h-6 w-16 bg-slate-200 rounded-full shrink-0" />
          <div className="space-y-2 flex-1">
            <div className="h-4 w-2/3 bg-slate-200 rounded" />
            <div className="h-3 w-full bg-slate-100 rounded" />
          </div>
        </div>
        <div className="h-8 w-24 bg-slate-200 rounded-lg shrink-0" />
      </div>
    ))}
  </div>
);
