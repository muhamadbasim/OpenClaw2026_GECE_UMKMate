const FULL_ACCESS = ['/dashboard','/chat','/handover','/orders','/customers','/products','/broadcast','/flows','/ai-agents','/ai','/knowledge','/settings','/channels/whatsapp']
export function extractNormalizedRole(input: any): string {
  return String(input?.role || input?.user?.role || 'admin').toLowerCase()
}
export function getAllowedPrimaryPathsForRole(_role?: string | null) { return FULL_ACCESS }
export function isPathAllowedForRole(path: string, role?: string | null) { return getAllowedPrimaryPathsForRole(role).some((item) => path === item || path.startsWith(`${item}/`)) }
