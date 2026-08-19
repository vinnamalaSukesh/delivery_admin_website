export interface AuditLogEntry {
  id: string;
  actor_id: string;
  actor_name: string | null;
  actor_role: string;
  action: string;
  entity_type: string;
  entity_id: string | null;
  description: string;
  created_at: string;
}
