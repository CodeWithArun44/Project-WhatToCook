import { computeOverallStats, computeSubjectStats } from './attendance';
import type { AttendanceRecord, Subject } from '../types';

/**
 * Renders a shareable PNG summary card containing only attendance percentages
 * and subject codes/names (no personal details).
 */
export function generateSummaryCardPNG(
  subjects: Subject[],
  records: AttendanceRecord[],
): string {
  const active = subjects.filter((s) => !s.deleted);
  const overall = computeOverallStats(active, records);
  const rowHeight = 46;
  const width = 720;
  const height = Math.max(320, 190 + active.length * rowHeight);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Background
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, width, height);

  // Header
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 26px system-ui, -apple-system, sans-serif';
  ctx.fillText('AttendSafe Summary', 36, 52);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '14px system-ui, -apple-system, sans-serif';
  ctx.fillText('Attendance percentages only · No personal data', 36, 76);

  // Overall pill
  const overallText =
    overall.percentage === null ? '—' : `${overall.percentage.toFixed(1)}%`;
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(36, 98, width - 72, 54);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '600 16px system-ui, -apple-system, sans-serif';
  ctx.fillText('Overall Attendance', 54, 131);

  ctx.fillStyle =
    overall.health === 'safe'
      ? '#34d399'
      : overall.health === 'warning'
        ? '#fbbf24'
        : '#fb7185';
  ctx.font = 'bold 24px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(overallText, width - 54, 133);
  ctx.textAlign = 'left';

  // Subject rows
  let y = 188;
  for (const subject of active) {
    const stats = computeSubjectStats(subject, records);
    const pctText =
      stats.percentage === null ? '—' : `${stats.percentage.toFixed(1)}%`;

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 15px system-ui, -apple-system, sans-serif';
    ctx.fillText(`${subject.code} — ${subject.name}`.slice(0, 42), 36, y);

    ctx.fillStyle =
      stats.health === 'safe'
        ? '#34d399'
        : stats.health === 'warning'
          ? '#fbbf24'
          : '#fb7185';
    ctx.font = 'bold 16px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`${pctText} (Target ${stats.targetPercent}%)`, width - 36, y);
    ctx.textAlign = 'left';

    ctx.strokeStyle = '#1e293b';
    ctx.beginPath();
    ctx.moveTo(36, y + 14);
    ctx.lineTo(width - 36, y + 14);
    ctx.stroke();

    y += rowHeight;
  }

  return canvas.toDataURL('image/png');
}
