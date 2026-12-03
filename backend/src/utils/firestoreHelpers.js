export function serializeFirestoreTimestamp(ts) {
  if (!ts) return null;
  if (typeof ts.toDate === 'function') {
    return ts.toDate().toISOString();
  }
  return ts;
}

export function isValidFirestoreDocId(id) {
  return Boolean(id && id.length <= 128 && !id.includes('/'));
}
