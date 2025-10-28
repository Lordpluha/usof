import { useQuery } from "@tanstack/react-query"

export const useAuth = () => {
  const query = useQuery({
    queryFn: async () => {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/user`, {
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json'
        }
      })
      if (!res.ok) {
        throw new Error('Failed to fetch user')
      }
      return res.json()
    },
    queryKey: ['user'],
    refetchOnWindowFocus: false,
    retry: false
  })

  return Object.assign(query, {
    isAuthenticated: query.isSuccess && !!query.data,
    user: query.data
  })
}