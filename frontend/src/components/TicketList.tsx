import { Ticket } from '../App'

interface TicketListProps {
  tickets: Ticket[]
}

const TicketList = ({ tickets }: TicketListProps) => {
  const getSentimentColor = (sentiment: string | null) => {
    switch (sentiment) {
      case 'Positive':
        return 'bg-green-100 text-green-800 border-green-300'
      case 'Negative':
        return 'bg-red-100 text-red-800 border-red-300'
      case 'Neutral':
        return 'bg-gray-100 text-gray-800 border-gray-300'
      default:
        return 'bg-yellow-100 text-yellow-800 border-yellow-300'
    }
  }

  const getCategoryColor = (category: string | null) => {
    switch (category) {
      case 'Technical':
        return 'bg-blue-100 text-blue-800'
      case 'Billing':
        return 'bg-purple-100 text-purple-800'
      case 'Sales':
        return 'bg-orange-100 text-orange-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (tickets.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-md p-8 text-center">
        <p className="text-gray-500 text-lg">No tickets found</p>
        <p className="text-gray-400 text-sm mt-2">
          Tickets will appear here in real-time when they are created
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {tickets.map((ticket) => (
        <div
          key={ticket.id}
          className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow"
        >
          <div className="flex justify-between items-start mb-4">
            <div className="flex-1">
              <p className="text-gray-800 text-lg mb-2">{ticket.description}</p>
              <p className="text-sm text-gray-500">
                Created: {formatDate(ticket.created_at)}
              </p>
            </div>
            <div className="flex gap-2 ml-4">
              {ticket.category && (
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${getCategoryColor(
                    ticket.category
                  )}`}
                >
                  {ticket.category}
                </span>
              )}
              {ticket.sentiment && (
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold border ${getSentimentColor(
                    ticket.sentiment
                  )}`}
                >
                  {ticket.sentiment}
                </span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-4 mt-4 pt-4 border-t border-gray-200">
            <span
              className={`text-xs font-medium ${
                ticket.processed
                  ? 'text-green-600'
                  : 'text-yellow-600'
              }`}
            >
              {ticket.processed ? '✓ Processed' : '⏳ Pending'}
            </span>
            <span className="text-xs text-gray-400">
              ID: {ticket.id.substring(0, 8)}...
            </span>
          </div>
        </div>
      ))}
    </div>
  )
}

export default TicketList

