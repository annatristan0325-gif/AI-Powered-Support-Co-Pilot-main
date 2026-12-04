import { useEffect, useState } from 'react'
import { createClient } from '@supabase/supabase-js'
import TicketList from './components/TicketList'
import './App.css'

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim()
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim()

// Only create client if credentials are available
const supabase = supabaseUrl && supabaseAnonKey 
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Supabase credentials not configured. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY')
} else {
  console.log('Supabase URL:', supabaseUrl)
  console.log('Supabase Key (first 20 chars):', supabaseAnonKey.substring(0, 20) + '...')
}

export interface Ticket {
  id: string
  created_at: string
  description: string
  category: string | null
  sentiment: string | null
  processed: boolean
}

function App() {
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!supabase) {
      setError('Supabase credentials not configured. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY')
      setLoading(false)
      return
    }

    // Initial fetch
    fetchTickets()

    // Subscribe to realtime changes
    const channel = supabase
      .channel('tickets-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'tickets'
        },
        (payload) => {
          console.log('Realtime update:', payload)
          fetchTickets()
        }
      )
      .subscribe()

    return () => {
      if (supabase) {
        supabase.removeChannel(channel)
      }
    }
  }, [])

  const fetchTickets = async () => {
    if (!supabase) {
      setError('Supabase client not initialized')
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      const { data, error: fetchError } = await supabase
        .from('tickets')
        .select('*')
        .order('created_at', { ascending: false })

      if (fetchError) {
        console.error('Supabase error:', fetchError)
        // Provide more specific error messages
        if (fetchError.message?.includes('Invalid API key') || fetchError.message?.includes('JWT')) {
          throw new Error('Invalid API key. Please check your VITE_SUPABASE_ANON_KEY in environment variables.')
        }
        if (fetchError.message?.includes('relation') || fetchError.message?.includes('does not exist')) {
          throw new Error('Table not found. Please run the setup.sql script in Supabase.')
        }
        throw new Error(fetchError.message || 'Failed to fetch tickets')
      }

      setTickets(data || [])
      setError(null)
    } catch (err) {
      console.error('Error fetching tickets:', err)
      const errorMessage = err instanceof Error 
        ? err.message 
        : 'Failed to fetch tickets'
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        <header className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            AI-Powered Support Co-Pilot
          </h1>
          <p className="text-gray-600">
            Real-time ticket monitoring and analysis dashboard
          </p>
        </header>

        {error && (
          <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
            <p className="font-semibold">Error: {error}</p>
            {!supabaseUrl && (
              <p className="text-sm mt-2">Missing VITE_SUPABASE_URL</p>
            )}
            {!supabaseAnonKey && (
              <p className="text-sm mt-2">Missing VITE_SUPABASE_ANON_KEY</p>
            )}
            {supabaseUrl && supabaseAnonKey && (
              <div className="text-sm mt-2 space-y-1">
                <p>Check browser console for details.</p>
                <p className="font-semibold">To fix "Invalid API key":</p>
                <ol className="list-decimal list-inside ml-2 space-y-1">
                  <li>Go to Supabase Dashboard → Settings → API</li>
                  <li>Copy the <strong>anon/public</strong> key (not service_role)</li>
                  <li>Update VITE_SUPABASE_ANON_KEY in your .env file</li>
                  <li>Restart dev server or rebuild</li>
                </ol>
              </div>
            )}
          </div>
        )}

        {loading && tickets.length === 0 ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            <p className="mt-4 text-gray-600">Loading tickets...</p>
          </div>
        ) : (
          <TicketList tickets={tickets} />
        )}
      </div>
    </div>
  )
}

export default App

