export default function NotificationsInbox({ notifications, unreadCount, onRead, onReadAll }) {
  return (
    <div className="absolute right-0 mt-2 w-80 max-h-96 overflow-y-auto bg-white border rounded-xl shadow-lg z-40">
      <div className="flex items-center justify-between px-4 py-2 border-b">
        <span className="font-semibold text-sm">Notifications</span>
        {unreadCount > 0 && (
          <button onClick={onReadAll} className="text-xs text-blue-600 hover:underline">
            Mark all read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <p className="p-4 text-sm text-gray-400">Nothing yet.</p>
      ) : (
        <ul>
          {notifications.map((n) => (
            <li key={n.id}>
              <button
                onClick={() => !n.read_at && onRead(n.id)}
                className={`w-full text-left px-4 py-3 text-sm border-b last:border-b-0 hover:bg-gray-50 ${
                  n.read_at ? 'text-gray-500' : 'bg-blue-50 font-medium'
                }`}
              >
                {n.message}
                <span className="block text-xs text-gray-400 font-normal">
                  {new Date(n.created_at).toLocaleDateString()}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}