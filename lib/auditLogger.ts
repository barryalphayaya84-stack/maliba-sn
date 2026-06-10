import { SupabaseClient } from '@supabase/supabase-js';

export async function logAuditEvent(
  supabase: SupabaseClient,
  userId: string,
  action: string,
  entityType: string,
  entityId?: string,
  metadata?: object
) {
  // Fire-and-forget: do NOT await to avoid blocking primary UI flows
  supabase
    .from('audit_logs')
    .insert([
      {
        user_id: userId,
        action,
        entity_type: entityType,
        entity_id: entityId || null,
        metadata: metadata || {},
      },
    ])
    .then(({ error }) => {
      if (error) {
        console.warn('Error saving audit log:', error);
      }
    })
    .catch((err) => {
      console.warn('Unhandled exception in audit logger:', err);
    });
}
