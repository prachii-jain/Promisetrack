// meet.jit.si is for demos only (embedded calls are time limited).
// For production, switch to JaaS or a self-hosted server; JWTs must come from the backend.
export const JITSI_DOMAIN = 'meet.jit.si';
export const roomName = (m) => `PromiseTrack-${m.roomCode || m.id}`;
export const inviteLink = (m) => `https://${JITSI_DOMAIN}/${roomName(m)}`;
