'use client';

import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, LineChart as LineChartIcon, TrendingUp } from 'lucide-react';
import type { ProductionRecord } from '@/lib/types';

interface ProductionTrendChartProps {
  records: ProductionRecord[];
}

/**
 * ARCHITECTURE.md section B - historical harvest volume, filterable by
 * commodity and by farmer group (kelompok tani).
 *
 * Everything here is derived with `useMemo` from the flat record list the
 * server already sent; there is no client fetch, so switching a filter is a
 * synchronous re-render rather than a network round trip.
 */

/**
 * Emerald/amber/teal series colours from AGENTS.md section 2, ordered so that
 * adjacent series stay distinguishable. Deliberately not random: a commodity
 * must keep the same colour between the line chart and the bar chart.
 */
const SERIES_COLORS = ['#10b981', '#f59e0b', '#0ea5e9', '#a855f7', '#f43f5e', '#14b8a6', '#eab308'];

const AXIS_STYLE = { fontSize: 11, fill: '#94a3b8' } as const;

function formatTonnes(value: number): string {
  return new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 }).format(value);
}

export default function ProductionTrendChart({ records }: ProductionTrendChartProps) {
  const [mode, setMode] = useState<'LINE' | 'BAR'>('LINE');
  const [farmerGroup, setFarmerGroup] = useState<string>('ALL');
  const [commodity, setCommodity] = useState<string>('ALL');

  const farmerGroups = useMemo(() => {
    const set = new Set<string>();
    for (const record of records) {
      if (record.farmerGroup && record.farmerGroup !== '-') set.add(record.farmerGroup);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'id'));
  }, [records]);

  const allCommodities = useMemo(() => {
    const set = new Set<string>();
    for (const record of records) set.add(record.commodityName);
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'id'));
  }, [records]);

  const { points, series } = useMemo(() => {
    const filtered = records.filter((record) => {
      if (farmerGroup !== 'ALL' && record.farmerGroup !== farmerGroup) return false;
      if (commodity !== 'ALL' && record.commodityName !== commodity) return false;
      return true;
    });

    const byYear = new Map<number, Record<string, number>>();
    const names = new Set<string>();

    for (const record of filtered) {
      names.add(record.commodityName);
      let bucket = byYear.get(record.year);
      if (!bucket) {
        bucket = {};
        byYear.set(record.year, bucket);
      }
      bucket[record.commodityName] = (bucket[record.commodityName] ?? 0) + record.volumeTonnes;
    }

    const seriesNames = Array.from(names).sort((a, b) => a.localeCompare(b, 'id'));
    const years = Array.from(byYear.keys()).sort((a, b) => a - b);

    const rows = years.map((year) => {
      const bucket = byYear.get(year) ?? {};
      const row: Record<string, number> = { year };
      // Zero-fill so a gap year does not break the line into segments.
      for (const name of seriesNames) {
        row[name] = Math.round((bucket[name] ?? 0) * 1000) / 1000;
      }
      return row;
    });

    return { points: rows, series: seriesNames };
  }, [records, farmerGroup, commodity]);

  const summary = useMemo(() => {
    if (points.length < 2) return null;
    const total = (row: Record<string, number>) =>
      series.reduce((sum, name) => sum + (row[name] ?? 0), 0);

    const first = total(points[0]);
    const last = total(points[points.length - 1]);
    // A percentage change against a zero baseline is undefined, not "infinite
    // growth" - show the absolute figure instead of a misleading multiple.
    const changePercent = first > 0 ? ((last - first) / first) * 100 : null;

    return {
      firstYear: points[0].year,
      lastYear: points[points.length - 1].year,
      latestTotal: last,
      changePercent,
    };
  }, [points, series]);

  if (records.length === 0) {
    return (
      <div className="glass-panel space-y-3 rounded-3xl p-8 text-center sm:p-12">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-slate-800 bg-slate-900 text-slate-500">
          <TrendingUp className="h-7 w-7" aria-hidden="true" />
        </div>
        <h3 className="text-lg font-bold text-white">Data historis produksi belum tersedia</h3>
        <p className="mx-auto max-w-lg text-sm text-slate-400">
          Grafik tren panen tahunan akan muncul di sini setelah pengelola desa mengisi tabel{' '}
          <code className="rounded bg-slate-900 px-1.5 py-0.5 text-xs text-emerald-400">
            production_records
          </code>{' '}
          dengan volume panen per komoditas dan kelompok tani.
        </p>
      </div>
    );
  }

  const selectClass =
    'min-h-[40px] rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-300 focus:border-emerald-500 focus:outline-none';

  return (
    <div className="space-y-4">
      <div className="glass-panel flex flex-col gap-4 rounded-2xl p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <label className="sr-only" htmlFor="filter-komoditas">
            Filter komoditas
          </label>
          <select
            id="filter-komoditas"
            value={commodity}
            onChange={(event) => setCommodity(event.target.value)}
            className={selectClass}
          >
            <option value="ALL">Semua komoditas ({allCommodities.length})</option>
            {allCommodities.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>

          {farmerGroups.length > 0 && (
            <>
              <label className="sr-only" htmlFor="filter-kelompok">
                Filter kelompok tani
              </label>
              <select
                id="filter-kelompok"
                value={farmerGroup}
                onChange={(event) => setFarmerGroup(event.target.value)}
                className={selectClass}
              >
                <option value="ALL">Semua kelompok tani</option>
                {farmerGroups.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </>
          )}
        </div>

        <div
          className="inline-flex self-start rounded-xl border border-slate-800 bg-slate-950 p-1"
          role="group"
          aria-label="Jenis grafik"
        >
          <button
            type="button"
            onClick={() => setMode('LINE')}
            aria-pressed={mode === 'LINE'}
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
              mode === 'LINE' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400 hover:text-white'
            }`}
          >
            <LineChartIcon className="h-3.5 w-3.5" aria-hidden="true" /> Tren
          </button>
          <button
            type="button"
            onClick={() => setMode('BAR')}
            aria-pressed={mode === 'BAR'}
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
              mode === 'BAR' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
            }`}
          >
            <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" /> Perbandingan
          </button>
        </div>
      </div>

      {summary && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-800 bg-slate-950/80 p-4">
            <span className="block text-[11px] text-slate-500">Periode data</span>
            <span className="text-lg font-black text-white">
              {summary.firstYear}&ndash;{summary.lastYear}
            </span>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-950/80 p-4">
            <span className="block text-[11px] text-slate-500">Panen {summary.lastYear}</span>
            <span className="text-lg font-black text-emerald-400">
              {formatTonnes(summary.latestTotal)} ton
            </span>
          </div>
          <div className="col-span-2 rounded-2xl border border-slate-800 bg-slate-950/80 p-4 sm:col-span-1">
            <span className="block text-[11px] text-slate-500">
              Perubahan sejak {summary.firstYear}
            </span>
            {summary.changePercent === null ? (
              <span className="text-lg font-black text-slate-400">&mdash;</span>
            ) : (
              <span
                className={`text-lg font-black ${
                  summary.changePercent >= 0 ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {summary.changePercent >= 0 ? '+' : ''}
                {formatTonnes(summary.changePercent)}%
              </span>
            )}
          </div>
        </div>
      )}

      <div className="glass-panel rounded-2xl p-3 sm:p-5">
        {/* Fixed pixel height, not a percentage: ResponsiveContainer measures its
            parent, and a percentage height inside an auto-height flow collapses
            the chart to zero on first paint. */}
        <div className="h-[300px] w-full sm:h-[380px]">
          <ResponsiveContainer width="100%" height="100%">
            {mode === 'LINE' ? (
              <LineChart data={points} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="year" tick={AXIS_STYLE} tickLine={false} axisLine={{ stroke: '#1e293b' }} />
                <YAxis
                  tick={AXIS_STYLE}
                  tickLine={false}
                  axisLine={false}
                  width={54}
                  label={{ value: 'ton', angle: -90, position: 'insideLeft', fill: '#64748b', fontSize: 10 }}
                />
                <Tooltip
                  contentStyle={{
                    background: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: 12,
                    fontSize: 12,
                  }}
                  labelStyle={{ color: '#f8fafc', fontWeight: 700 }}
                  formatter={(value: number, name: string) => [`${formatTonnes(value)} ton`, name]}
                />
                <Legend wrapperStyle={{ fontSize: 11, paddingTop: 8 }} />
                {series.map((name, index) => (
                  <Line
                    key={name}
                    type="monotone"
                    dataKey={name}
                    stroke={SERIES_COLORS[index % SERIES_COLORS.length]}
                    strokeWidth={2}
                    dot={{ r: 3 }}
                    activeDot={{ r: 5 }}
                    // Re-animating on every filter change is ~300 ms of
                    // main-thread work for no information gain.
                    isAnimationActive={false}
                  />
                ))}
              </LineChart>
            ) : (
              <BarChart data={points} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="year" tick={AXIS_STYLE} tickLine={false} axisLine={{ stroke: '#1e293b' }} />
                <YAxis tick={AXIS_STYLE} tickLine={false} axisLine={false} width={54} />
                <Tooltip
                  cursor={{ fill: 'rgba(148,163,184,0.08)' }}
                  contentStyle={{
                    background: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: 12,
                    fontSize: 12,
                  }}
                  labelStyle={{ color: '#f8fafc', fontWeight: 700 }}
                  formatter={(value: number, name: string) => [`${formatTonnes(value)} ton`, name]}
                />
                <Legend wrapperStyle={{ fontSize: 11, paddingTop: 8 }} />
                {series.map((name, index) => (
                  <Bar
                    key={name}
                    dataKey={name}
                    fill={SERIES_COLORS[index % SERIES_COLORS.length]}
                    radius={[4, 4, 0, 0]}
                    isAnimationActive={false}
                  />
                ))}
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
