// Last semester's posters printed campusevents://event/<id> — "event", singular.
// The route is now /events/<id>, and the posters cannot be reprinted.
const OLD_EVENT_LINK = /^campusevents:\/\/event\/(\w+)/;

export function redirectSystemPath({ path }: { path: string; initial: boolean }) {
  // `path` is the whole link, for example "campusevents://event/e2".
  // This runs before any screen exists, so it must never throw: whatever happens,
  // the link is handed back and the router decides what to show.
  try {
    const oldLink = OLD_EVENT_LINK.exec(path);
    if (oldLink) return `/events/${oldLink[1]}`;
    return path;
  } catch {
    return path;
  }
}
