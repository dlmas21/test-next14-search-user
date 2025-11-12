'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { GitHubUserDetail, GitHubError } from '@/types/github';
import styles from './page.module.css';

export default function UserDetailPage() {
  const params = useParams();
  const router = useRouter();
  const userId = params.id as string;
  const [user, setUser] = useState<GitHubUserDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchUser = async () => {
      if (!userId) return;

      setLoading(true);
      setError(null);

      try {
        const response = await fetch(`https://api.github.com/users/${userId}`);

        if (!response.ok) {
          if (response.status === 403) {
            const errorData: GitHubError = await response.json();
            throw new Error(
              errorData.message || 'Превышен лимит запросов. Попробуйте позже.'
            );
          }
          if (response.status === 404) {
            throw new Error('Пользователь не найден');
          }
          throw new Error(`Ошибка: ${response.status} ${response.statusText}`);
        }

        const data: GitHubUserDetail = await response.json();
        setUser(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Ошибка загрузки');
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [userId]);

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loaderContainer}>
          <div className={styles.loader}></div>
          <p>Загрузка...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.container}>
        <button className={styles.backButton} onClick={() => router.back()}>
          ← Назад
        </button>
        <div className={styles.errorContainer}>
          <p className={styles.errorText}>{error}</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className={styles.container}>
      <button className={styles.backButton} onClick={() => router.back()}>
        ← Назад
      </button>

      <div className={styles.userDetailContainer}>
        <div className={styles.header}>
          <img
            src={user.avatar_url}
            alt={user.login}
            className={styles.avatar}
          />
          <div className={styles.headerInfo}>
            <h1 className={styles.userName}>{user.name || user.login}</h1>
            <p className={styles.userLogin}>@{user.login}</p>
            {user.bio && <p className={styles.bio}>{user.bio}</p>}
          </div>
        </div>

        <div className={styles.infoGrid}>
          <div className={styles.infoSection}>
            <h2 className={styles.sectionTitle}>Основная информация</h2>
            <div className={styles.infoList}>
              <div className={styles.infoItem}>
                <span className={styles.infoLabel}>ID:</span>
                <span className={styles.infoValue}>{user.id}</span>
              </div>
              <div className={styles.infoItem}>
                <span className={styles.infoLabel}>Тип:</span>
                <span className={styles.infoValue}>{user.type}</span>
              </div>
              {user.company && (
                <div className={styles.infoItem}>
                  <span className={styles.infoLabel}>Компания:</span>
                  <span className={styles.infoValue}>{user.company}</span>
                </div>
              )}
              {user.location && (
                <div className={styles.infoItem}>
                  <span className={styles.infoLabel}>Местоположение:</span>
                  <span className={styles.infoValue}>{user.location}</span>
                </div>
              )}
              {user.email && (
                <div className={styles.infoItem}>
                  <span className={styles.infoLabel}>Email:</span>
                  <span className={styles.infoValue}>{user.email}</span>
                </div>
              )}
              {user.blog && (
                <div className={styles.infoItem}>
                  <span className={styles.infoLabel}>Блог:</span>
                  <a
                    href={user.blog}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.infoLink}
                  >
                    {user.blog}
                  </a>
                </div>
              )}
              {user.twitter_username && (
                <div className={styles.infoItem}>
                  <span className={styles.infoLabel}>Twitter:</span>
                  <a
                    href={`https://twitter.com/${user.twitter_username}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.infoLink}
                  >
                    @{user.twitter_username}
                  </a>
                </div>
              )}
              <div className={styles.infoItem}>
                <span className={styles.infoLabel}>Hireable:</span>
                <span className={styles.infoValue}>
                  {user.hireable ? 'Да' : 'Нет'}
                </span>
              </div>
              <div className={styles.infoItem}>
                <span className={styles.infoLabel}>Site Admin:</span>
                <span className={styles.infoValue}>
                  {user.site_admin ? 'Да' : 'Нет'}
                </span>
              </div>
            </div>
          </div>

          <div className={styles.infoSection}>
            <h2 className={styles.sectionTitle}>Статистика</h2>
            <div className={styles.statsGrid}>
              <div className={styles.statCard}>
                <div className={styles.statValue}>{user.public_repos}</div>
                <div className={styles.statLabel}>Публичных репозиториев</div>
              </div>
              <div className={styles.statCard}>
                <div className={styles.statValue}>{user.public_gists}</div>
                <div className={styles.statLabel}>Gists</div>
              </div>
              <div className={styles.statCard}>
                <div className={styles.statValue}>{user.followers}</div>
                <div className={styles.statLabel}>Подписчиков</div>
              </div>
              <div className={styles.statCard}>
                <div className={styles.statValue}>{user.following}</div>
                <div className={styles.statLabel}>Подписок</div>
              </div>
            </div>
          </div>

          <div className={styles.infoSection}>
            <h2 className={styles.sectionTitle}>Даты</h2>
            <div className={styles.infoList}>
              <div className={styles.infoItem}>
                <span className={styles.infoLabel}>Создан:</span>
                <span className={styles.infoValue}>
                  {new Date(user.created_at).toLocaleDateString('ru-RU', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </span>
              </div>
              <div className={styles.infoItem}>
                <span className={styles.infoLabel}>Обновлен:</span>
                <span className={styles.infoValue}>
                  {new Date(user.updated_at).toLocaleDateString('ru-RU', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </span>
              </div>
            </div>
          </div>

          <div className={styles.infoSection}>
            <h2 className={styles.sectionTitle}>Ссылки</h2>
            <div className={styles.linksList}>
              <a
                href={user.html_url}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.linkButton}
              >
                Профиль на GitHub
              </a>
              <a
                href={user.followers_url}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.linkButton}
              >
                Подписчики
              </a>
              <a
                href={user.following_url.replace('{/other_user}', '')}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.linkButton}
              >
                Подписки
              </a>
              <a
                href={user.repos_url}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.linkButton}
              >
                Репозитории
              </a>
              <a
                href={user.gists_url}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.linkButton}
              >
                Gists
              </a>
              <a
                href={user.events_url.replace('{/privacy}', '')}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.linkButton}
              >
                События
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

