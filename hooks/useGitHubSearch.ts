import { useState, useEffect } from 'react';
import { GitHubSearchResponse, GitHubUser, GitHubError } from '@/types/github';
import { useDebounce } from './useDebounce';

export function useGitHubSearch() {
  const [query, setQuery] = useState('');
  const [users, setUsers] = useState<GitHubUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const debouncedQuery = useDebounce(query, 500);

  useEffect(() => {
    if (!debouncedQuery.trim()) {
      setUsers([]);
      return;
    }

    const searchUsers = async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await fetch(
          `https://api.github.com/search/users?q=${encodeURIComponent(debouncedQuery)}`
        );

        if (!response.ok) {
          if (response.status === 403) {
            const errorData: GitHubError = await response.json();
            throw new Error(
              errorData.message || 'Превышен лимит запросов. Попробуйте позже.'
            );
          }
          throw new Error(`Ошибка: ${response.status}`);
        }

        const data: GitHubSearchResponse = await response.json();
        setUsers(data.items || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Ошибка при поиске');
        setUsers([]);
      } finally {
        setLoading(false);
      }
    };

    searchUsers();
  }, [debouncedQuery]);

  const search = (newQuery: string) => {
    setQuery(newQuery);
  };

  return {
    users,
    loading,
    error,
    search,
    query,
  };
}

