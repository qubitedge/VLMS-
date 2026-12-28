const KEY = 'vlms_guest_solved';
const COURSE_KEY = 'vlms_guest_course';

export function markGuestSolved(experimentId: string, courseId: string) {
  // solved_experiments drives the guest's course page; the other two are migrated on login
  for (const [key, value] of [
    ['solved_experiments', true],
    [KEY, true],
    [COURSE_KEY, courseId],
  ] as const) {
    const data = JSON.parse(localStorage.getItem(key) || '{}');
    data[experimentId] = value;
    localStorage.setItem(key, JSON.stringify(data));
  }
}

export function hasGuestSolved(experimentId: string): boolean {
  const data = JSON.parse(localStorage.getItem(KEY) || '{}');
  return !!data[experimentId];
}

export function getGuestSolvedAll(): Record<string, boolean> {
  return JSON.parse(localStorage.getItem(KEY) || '{}');
}