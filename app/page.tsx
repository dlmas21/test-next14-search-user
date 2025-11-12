'use client';

import { useState } from 'react';
import { useGitHubSearch } from '@/hooks/useGitHubSearch';
import styles from './page.module.css';
import Link from 'next/link';

export default function Home() {
  const { users, loading, error, search, query } = useGitHubSearch();
  const [inputValue, setInputValue] = useState('');

  const handleSearch = () => {
    search(inputValue);
  };

  return (
    <div className={styles.container}>
      <main className={styles.main}>
        <h1 className={styles.title}>Поиск пользователей GitHub</h1>

        <div className={styles.searchContainer}>
          <input
            type="text"
            className={styles.searchInput}
            placeholder="Введите логин пользователя..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                handleSearch();
              }
            }}
          />
          <button
            className={styles.searchButton}
            onClick={handleSearch}
            disabled={loading || !inputValue.trim()}
          >
            Найти
          </button>
        </div>

        {loading && (
          <div className={styles.loaderContainer}>
            <div className={styles.loader}></div>
            <p>Загрузка...</p>
          </div>
        )}

        {error && (
          <div className={styles.errorContainer}>
            <p className={styles.errorText}>{error}</p>
          </div>
        )}

        {!loading && !error && query && users.length === 0 && (
          <div className={styles.emptyContainer}>
            <p>Пользователи не найдены</p>
          </div>
        )}

        {!loading && !error && users.length > 0 && (
          <div className={styles.resultsContainer}>
            <h2 className={styles.resultsTitle}>
              Найдено пользователей: {users.length}
            </h2>
            <div className={styles.cardsGrid}>
              {users.map((user) => (
                <Link
                  key={user.id}
                  href={`/users/${user.login}`}
                  className={styles.userCard}
                >
                  <img
                    src={user.avatar_url}
                    alt={user.login}
                    className={styles.avatar}
                  />
                  <h3 className={styles.userLogin}>{user.login}</h3>
                  <a
                    href={user.html_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.githubLink}
                    onClick={(e) => e.stopPropagation()}
                  >
                    Открыть на GitHub →
                  </a>
                </Link>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

