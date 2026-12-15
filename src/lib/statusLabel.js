// The database keeps the status value 'disputed'; the app calls it "declined".
export const statusLabel = (status) => (status === 'disputed' ? 'declined' : status)