export const VALID_PRODUCTS = [
  { value: 'control-panel', label: 'AI Web Hosting Control Panel' },
  { value: 'videxpulse-cloud', label: 'VidexPulse Cloud (Push & PWA)' },
  { value: 'expense-tracker', label: 'VidexPulse Expense Tracker (Android)' },
  { value: 'sdks', label: 'Push SDKs & Demo Apps' },
  { value: 'wp-plugins', label: 'WordPress Plugins' },
  { value: 'other', label: 'General / Other' },
] as const;

export const VALID_CATEGORIES = [
  { value: 'installation', label: 'Installation & Setup' },
  { value: 'bug', label: 'Bug / Error Report' },
  { value: 'security', label: 'Security & SSL' },
  { value: 'billing', label: 'Account & Licensing' },
  { value: 'feature', label: 'Feature Request' },
  { value: 'general', label: 'General Question' },
] as const;

export const VALID_PRIORITIES = ['low', 'normal', 'high', 'urgent'] as const;
export const VALID_STATUSES = ['open', 'pending', 'assigned', 'resolved', 'closed'] as const;

export const MAX_ATTACHMENTS = 3;
export const MAX_ATTACHMENT_BYTES = 1024 * 1024; // 1 MB

const PRODUCT_SET = new Set<string>(VALID_PRODUCTS.map((p) => p.value));
const CATEGORY_SET = new Set<string>(VALID_CATEGORIES.map((c) => c.value));
const PRIORITY_SET = new Set<string>(VALID_PRIORITIES);
const STATUS_SET = new Set<string>(VALID_STATUSES);

export function isValidProduct(v: string): boolean {
  return PRODUCT_SET.has(v);
}

export function isValidCategory(v: string): boolean {
  return CATEGORY_SET.has(v);
}

export function isValidPriority(v: string): boolean {
  return PRIORITY_SET.has(v);
}

export function isValidStatus(v: string): boolean {
  return STATUS_SET.has(v);
}

export interface SupportAttachment {
  name: string;
  mimeType: string;
  sizeBytes: number;
  dataUrl: string;
}

export interface SupportTicketDTO {
  id: number;
  ticket_number: string;
  user_id: number;
  user_name: string;
  user_email: string;
  product: string;
  category: string;
  priority: string;
  title: string;
  description: string;
  environment: string;
  status: string;
  assigned_to: string;
  admin_notes: string;
  attachment_count: number;
  attachments?: SupportAttachment[];
  created_at: string;
  updated_at: string;
  resolved_at: string | null;
  closed_at: string | null;
}

export interface SupportCommentDTO {
  id: number;
  ticket_id: number;
  author_user_id: number | null;
  author_name: string;
  author_role: string;
  message: string;
  created_at: string;
}

function parseDataUrlSize(dataUrl: string): { mimeType: string; sizeBytes: number } | null {
  const match = String(dataUrl || '').match(
    /^data:(image\/(?:png|jpeg|jpg|webp|gif));base64,([A-Za-z0-9+/=]+)$/i
  );
  if (!match) return null;
  const mimeType = match[1].toLowerCase();
  const buf = Buffer.from(match[2], 'base64');
  return { mimeType, sizeBytes: buf.length };
}

export function validateTicketAttachments(rawAttachments: unknown): SupportAttachment[] {
  if (rawAttachments === undefined || rawAttachments === null) {
    return [];
  }
  if (!Array.isArray(rawAttachments)) {
    throw new Error('Attachments must be an array.');
  }
  if (rawAttachments.length > MAX_ATTACHMENTS) {
    throw new Error(`You can upload at most ${MAX_ATTACHMENTS} images per ticket.`);
  }

  return rawAttachments.map((item, idx) => {
    const obj = item as { name?: unknown; dataUrl?: unknown } | null;
    const dataUrl = String(obj?.dataUrl || '').trim();
    const parsed = parseDataUrlSize(dataUrl);
    if (!parsed) {
      throw new Error(`Attachment #${idx + 1} must be a valid PNG, JPEG, WebP, or GIF image.`);
    }
    if (parsed.sizeBytes >= MAX_ATTACHMENT_BYTES) {
      throw new Error(`Attachment #${idx + 1} must be smaller than 1 MB.`);
    }
    return {
      name: String(obj?.name || `screenshot-${idx + 1}.png`)
        .trim()
        .slice(0, 120),
      mimeType: parsed.mimeType,
      sizeBytes: parsed.sizeBytes,
      dataUrl,
    };
  });
}

export function formatTicketRow(
  row: Record<string, unknown>,
  options: { includeAttachments?: boolean } = {}
): SupportTicketDTO {
  const includeAttachments = options.includeAttachments ?? true;
  let attachments: SupportAttachment[] = [];
  try {
    const parsed = JSON.parse(String(row.attachments_json || '[]'));
    if (Array.isArray(parsed)) {
      attachments = parsed.map((a) => ({
        name: String(a.name || 'attachment.png'),
        mimeType: String(a.mimeType || 'image/png'),
        sizeBytes: Number(a.sizeBytes || 0),
        dataUrl: String(a.dataUrl || ''),
      }));
    }
  } catch {
    attachments = [];
  }

  const dto: SupportTicketDTO = {
    id: Number(row.id),
    ticket_number: String(row.ticket_number || ''),
    user_id: Number(row.user_id),
    user_name: String(row.user_name || ''),
    user_email: String(row.user_email || ''),
    product: String(row.product || 'other'),
    category: String(row.category || 'general'),
    priority: String(row.priority || 'normal'),
    title: String(row.title || ''),
    description: String(row.description || ''),
    environment: String(row.environment || ''),
    status: String(row.status || 'open'),
    assigned_to: String(row.assigned_to || ''),
    admin_notes: String(row.admin_notes || ''),
    attachment_count: attachments.length,
    created_at: String(row.created_at || ''),
    updated_at: String(row.updated_at || ''),
    resolved_at: row.resolved_at ? String(row.resolved_at) : null,
    closed_at: row.closed_at ? String(row.closed_at) : null,
  };

  if (includeAttachments) {
    dto.attachments = attachments;
  }
  return dto;
}

export function formatCommentRow(row: Record<string, unknown>): SupportCommentDTO {
  return {
    id: Number(row.id),
    ticket_id: Number(row.ticket_id),
    author_user_id: row.author_user_id !== null && row.author_user_id !== undefined ? Number(row.author_user_id) : null,
    author_name: String(row.author_name || ''),
    author_role: String(row.author_role || 'customer'),
    message: String(row.message || ''),
    created_at: String(row.created_at || ''),
  };
}
