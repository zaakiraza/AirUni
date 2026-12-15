// Convert API validation errors [{field,message}] into { field: message }
export const fieldErrors = (err) =>
  Object.fromEntries((err?.errors ?? []).filter((e) => e.field).map((e) => [e.field, e.message]))
