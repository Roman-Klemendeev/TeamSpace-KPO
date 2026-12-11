'use client';

import { FormEvent, useEffect, useState } from 'react';
import type { InterestGroup, Post } from '../../shared/types';

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';

const fallbackPosts: Post[] = [
  {
    id: 'post-1',
    author: 'Анна Смирнова',
    role: 'Frontend-разработчик',
    time: 'Сегодня, 10:30',
    text: 'Завершила первый экран личного кабинета. Подготовила адаптивную версию и буду рада обратной связи команды.',
    likesCount: 12,
    likedByMe: false,
  },
  {
    id: 'post-2',
    author: 'Илья Петров',
    role: 'Системный аналитик',
    time: 'Вчера, 16:45',
    text: 'Опубликовал черновик модели данных для корпоративной социальной сети. Посмотрите, пожалуйста, раздел с группами по интересам.',
    likesCount: 8,
    likedByMe: true,
  },
];

const fallbackGroups: InterestGroup[] = [
  {
    id: 'group-1',
    name: 'Frontend-разработка',
    description: 'Обсуждение интерфейсов, React и TypeScript',
    membersCount: 24,
    joined: true,
  },
  {
    id: 'group-2',
    name: 'Общие новости',
    description: 'Новости команды и объявления',
    membersCount: 58,
    joined: true,
  },
  {
    id: 'group-3',
    name: 'Обмен опытом',
    description: 'Полезные материалы и профессиональные советы',
    membersCount: 16,
    joined: false,
  },
];

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  });
  if (!response.ok) {
    const result = (await response.json().catch(() => ({}))) as { message?: string };
    throw new Error(result.message ?? 'Не удалось выполнить запрос.');
  }
  return (await response.json()) as T;
}

function initials(name: string): string {
  return name
    .split(' ')
    .slice(0, 2)
    .map((part) => part[0])
    .join('');
}

export default function HomePage() {
  const [posts, setPosts] = useState<Post[]>(fallbackPosts);
  const [groups, setGroups] = useState<InterestGroup[]>(fallbackGroups);
  const [postText, setPostText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [apiOnline, setApiOnline] = useState(false);
  const [message, setMessage] = useState('');
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    let active = true;
    setIsHydrated(true);
    Promise.all([requestJson<Post[]>('/posts'), requestJson<InterestGroup[]>('/groups')])
      .then(([loadedPosts, loadedGroups]) => {
        if (active) {
          setPosts(loadedPosts);
          setGroups(loadedGroups);
          setApiOnline(true);
        }
      })
      .catch(() => {
        if (active) {
          setApiOnline(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  async function createPost(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = postText.trim();
    if (text.length < 3 || text.length > 500) {
      setMessage('Введите от 3 до 500 символов.');
      return;
    }

    setIsSending(true);
    setMessage('');
    try {
      const created = await requestJson<Post>('/posts', {
        method: 'POST',
        body: JSON.stringify({ text }),
      });
      setPosts((current) => [created, ...current]);
      setPostText('');
      setApiOnline(true);
      setMessage('Публикация добавлена в ленту.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Не удалось добавить публикацию.');
    } finally {
      setIsSending(false);
    }
  }

  async function toggleLike(post: Post) {
    try {
      const updated = await requestJson<Post>(`/posts/${post.id}/like`, { method: 'POST' });
      setPosts((current) => current.map((item) => (item.id === updated.id ? updated : item)));
      setApiOnline(true);
    } catch {
      setPosts((current) =>
        current.map((item) =>
          item.id === post.id
            ? {
                ...item,
                likedByMe: !item.likedByMe,
                likesCount: item.likesCount + (item.likedByMe ? -1 : 1),
              }
            : item
        )
      );
    }
  }

  async function toggleJoin(group: InterestGroup) {
    try {
      const updated = await requestJson<InterestGroup>(`/groups/${group.id}/join`, {
        method: 'POST',
      });
      setGroups((current) => current.map((item) => (item.id === updated.id ? updated : item)));
      setApiOnline(true);
    } catch {
      setGroups((current) =>
        current.map((item) =>
          item.id === group.id
            ? {
                ...item,
                joined: !item.joined,
                membersCount: item.membersCount + (item.joined ? -1 : 1),
              }
            : item
        )
      );
    }
  }

  return (
    <main
      className="app-shell"
      data-testid="teamspace-app"
      data-hydrated={isHydrated ? 'true' : 'false'}
    >
      <header className="topbar">
        <a className="brand" href="#top" aria-label="TeamSpace — на главную">
          <span className="brand-mark">T</span>
          <span>
            Team<span className="brand-accent">Space</span>
          </span>
        </a>
        <nav className="main-nav" aria-label="Основная навигация">
          <a className="nav-active" href="#feed">
            Лента
          </a>
          <a href="#groups">Сообщества</a>
          <a href="#profile">Мой профиль</a>
        </nav>
        <div className="top-user">
          <span className="avatar avatar-small">ВЫ</span>
          <span>Мой аккаунт</span>
        </div>
      </header>

      <section className="hero" id="top">
        <div className="hero-copy">
          <p className="eyebrow">КОРПОРАТИВНАЯ СОЦИАЛЬНАЯ СЕТЬ</p>
          <h1>
            Команда начинается
            <br />
            <span>с общения.</span>
          </h1>
          <p className="hero-description">
            Делитесь идеями, находите единомышленников и следите за тем, что происходит в команде.
          </p>
          <a className="hero-link" href="#feed">
            Перейти к публикациям <span>↘</span>
          </a>
        </div>
        <div className="hero-visual" aria-hidden="true">
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="hero-bubble bubble-main">TS</div>
          <div className="hero-bubble bubble-one">
            Идеи
            <br />
            вместе
          </div>
          <div className="hero-bubble bubble-two">
            +12
            <br />
            <small>лайков</small>
          </div>
          <div className="hero-dot dot-one" />
          <div className="hero-dot dot-two" />
        </div>
      </section>

      <div className="workspace">
        <section className="feed-column" id="feed">
          <div className="section-title-row">
            <div>
              <p className="eyebrow">БУДЬТЕ В КУРСЕ</p>
              <h2>Лента команды</h2>
            </div>
            <span className="live-indicator">
              <i />
              {apiOnline ? 'API подключено' : 'Демо-режим'}
            </span>
          </div>

          <form className="composer card" onSubmit={createPost}>
            <div className="composer-top">
              <span className="avatar avatar-you">ВЫ</span>
              <div>
                <strong>Поделитесь новостью</strong>
                <span>Что нового произошло в вашей работе?</span>
              </div>
            </div>
            <label className="sr-only" htmlFor="post-text">
              Текст публикации
            </label>
            <textarea
              id="post-text"
              value={postText}
              onChange={(event) => setPostText(event.target.value)}
              maxLength={500}
              placeholder="Напишите сообщение для команды..."
            />
            <div className="composer-bottom">
              <span>{postText.length}/500 символов</span>
              <button className="primary-button" type="submit" disabled={isSending}>
                {isSending ? 'Публикуем...' : 'Опубликовать ↗'}
              </button>
            </div>
            {message && (
              <p className="form-message" role="status">
                {message}
              </p>
            )}
          </form>

          <div className="posts-list">
            {posts.map((post) => (
              <article className="post-card card" key={post.id}>
                <div className="post-head">
                  <span className="avatar">{initials(post.author)}</span>
                  <div className="post-author">
                    <strong>{post.author}</strong>
                    <span>{post.role}</span>
                  </div>
                  <time>{post.time}</time>
                </div>
                <p className="post-text">{post.text}</p>
                <div className="post-footer">
                  <button
                    className={post.likedByMe ? 'like-button liked' : 'like-button'}
                    onClick={() => void toggleLike(post)}
                    type="button"
                    aria-pressed={post.likedByMe}
                  >
                    <span>{post.likedByMe ? '♥' : '♡'}</span> {post.likesCount}{' '}
                    {post.likesCount === 1 ? 'отметка' : 'отметок'}
                  </button>
                  <span className="post-meta">Публикация команды</span>
                </div>
              </article>
            ))}
            {posts.length === 0 && (
              <div className="empty-state card">
                Пока нет публикаций. Создайте первую запись для команды.
              </div>
            )}
          </div>
        </section>

        <aside className="sidebar">
          <section className="profile-card card" id="profile">
            <div className="profile-cover">
              <span>TEAM MEMBER</span>
            </div>
            <div className="profile-main">
              <span className="avatar profile-avatar">ВЫ</span>
              <h3>Участник команды</h3>
              <p>Профиль демонстрационного пользователя</p>
              <div className="profile-stats">
                <div>
                  <strong>1</strong>
                  <span>уровень</span>
                </div>
                <div>
                  <strong>120</strong>
                  <span>опыта</span>
                </div>
                <div>
                  <strong>{groups.filter((group) => group.joined).length}</strong>
                  <span>группы</span>
                </div>
              </div>
              <div className="experience-label">
                <span>Прогресс уровня</span>
                <b>120 / 200 XP</b>
              </div>
              <div className="progress-track">
                <span />
              </div>
            </div>
          </section>

          <section className="groups-card card" id="groups">
            <div className="side-title">
              <div>
                <p className="eyebrow">ВАШИ ИНТЕРЕСЫ</p>
                <h3>Сообщества</h3>
              </div>
              <span className="count-badge">{groups.length}</span>
            </div>
            <div className="groups-list">
              {groups.map((group, index) => (
                <div className="group-item" key={group.id}>
                  <div className={`group-icon group-color-${index + 1}`}>
                    {['⌘', '◈', '✳'][index % 3]}
                  </div>
                  <div className="group-info">
                    <strong>{group.name}</strong>
                    <span>{group.membersCount} участников</span>
                    <small>{group.description}</small>
                  </div>
                  <button
                    className={group.joined ? 'join-button joined' : 'join-button'}
                    type="button"
                    onClick={() => void toggleJoin(group)}
                    aria-label={
                      group.joined
                        ? `Покинуть группу ${group.name}`
                        : `Вступить в группу ${group.name}`
                    }
                  >
                    {group.joined ? '✓' : '+'}
                  </button>
                </div>
              ))}
            </div>
            <p className="groups-hint">
              Нажмите «+», чтобы вступить в сообщество, или «✓», чтобы выйти.
            </p>
          </section>

          <div className="prototype-note">
            <span>i</span>
            <p>
              <strong>Прототип v0.2</strong>
              <br />
              Часть функций работает в демонстрационном режиме. Данные API хранятся в памяти
              сервера.
            </p>
          </div>
        </aside>
      </div>

      <footer className="footer">
        <span>TeamSpace © 2026</span>
        <span>Учебный проект · Конструирование программного обеспечения</span>
      </footer>
    </main>
  );
}
