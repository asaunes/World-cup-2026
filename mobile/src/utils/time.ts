// Time utility functions

export function formatKickoff(utcIso: string): string {
  const date = new Date(utcIso);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function formatMatchDate(utcIso: string): string {
  const date = new Date(utcIso);
  return date.toLocaleDateString([], {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function formatFullDateTime(utcIso: string): string {
  const date = new Date(utcIso);
  return date.toLocaleDateString([], {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function isToday(utcIso: string): boolean {
  const today = new Date();
  const d = new Date(utcIso);
  return (
    d.getDate() === today.getDate() &&
    d.getMonth() === today.getMonth() &&
    d.getFullYear() === today.getFullYear()
  );
}

export function isTomorrow(utcIso: string): boolean {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const d = new Date(utcIso);
  return (
    d.getDate() === tomorrow.getDate() &&
    d.getMonth() === tomorrow.getMonth() &&
    d.getFullYear() === tomorrow.getFullYear()
  );
}

export function groupMatchesByDate(matches: { kickoffUtc: string }[]): Record<string, typeof matches> {
  return matches.reduce(
    (acc, match) => {
      const key = match.kickoffUtc.split('T')[0];
      if (!acc[key]) acc[key] = [];
      acc[key].push(match);
      return acc;
    },
    {} as Record<string, typeof matches>,
  );
}

export function timeUntilKickoff(utcIso: string): string {
  const diff = new Date(utcIso).getTime() - Date.now();
  if (diff <= 0) return 'Now';
  const hours = Math.floor(diff / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);
  if (hours > 24) {
    const days = Math.floor(hours / 24);
    return `${days}d`;
  }
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}
