import AuditLog from '../models/AuditLog.js';

/**
 * Resolves the client IP using Express trust-proxy semantics only (req.ip),
 * never trusting raw unvalidated X-Forwarded-For headers.
 */
export function getTrustedClientIp(req) {
  const raw = req?.ip || req?.socket?.remoteAddress || '127.0.0.1';
  return String(raw).replace(/^::ffff:/, '').slice(0, 64);
}

/**
 * Writes an immutable audit event asynchronously without interrupting main transaction paths.
 */
export async function recordAuditEvent({
  req = null,
  actor = null,
  action,
  targetType = 'system',
  targetId = '',
  metadata = {},
}) {
  try {
    const resolvedActor = actor || req?.user || null;
    await AuditLog.create({
      actor: resolvedActor?._id || resolvedActor?.id || null,
      actorEmail: resolvedActor?.email || '',
      actorRole: resolvedActor?.role || 'anonymous',
      action,
      targetType,
      targetId: targetId ? String(targetId) : '',
      ipAddress: req ? getTrustedClientIp(req) : '',
      metadata,
    });
  } catch (err) {
    console.error('[AuditLog] Failed to record audit event:', err.message);
  }
}
