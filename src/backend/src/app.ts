import express, { Request, Response } from 'express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import { openApiDocument } from './openapi';
import { validatePostText } from './domain/post-validation';

interface Post {
  id: string;
  author: string;
  role: string;
  time: string;
  text: string;
  likesCount: number;
  likedByMe: boolean;
}

interface InterestGroup {
  id: string;
  name: string;
  description: string;
  membersCount: number;
  joined: boolean;
}

export const app = express();
app.use(cors());
app.use(express.json());

const initialPosts: Post[] = [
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

const initialGroups: InterestGroup[] = [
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

let posts: Post[] = initialPosts.map((post) => ({ ...post }));
let groups: InterestGroup[] = initialGroups.map((group) => ({ ...group }));
let nextPostId = 3;

export function resetDemoData(): void {
  posts = initialPosts.map((post) => ({ ...post }));
  groups = initialGroups.map((group) => ({ ...group }));
  nextPostId = 3;
}

app.get('/api/health', (_request: Request, response: Response) => {
  response.status(200).json({ status: 'ok', service: 'teamspace-prototype-api' });
});

app.get('/api/openapi.json', (_request: Request, response: Response) => {
  response.status(200).json(openApiDocument);
});

app.use(
  '/api/docs',
  swaggerUi.serve,
  swaggerUi.setup(openApiDocument, {
    customSiteTitle: 'TeamSpace API — Swagger UI',
    explorer: true,
    swaggerOptions: {
      displayRequestDuration: true,
      persistAuthorization: true,
    },
  })
);

app.get('/api/posts', (_request: Request, response: Response) => {
  response.status(200).json(posts);
});

app.post('/api/posts', (request: Request, response: Response) => {
  const validation = validatePostText(request.body?.text);

  if (!validation.valid) {
    response.status(400).json({ message: validation.message });
    return;
  }

  const post: Post = {
    id: `post-${nextPostId}`,
    author: 'Вы',
    role: 'Участник команды',
    time: 'Только что',
    text: validation.text,
    likesCount: 0,
    likedByMe: false,
  };
  nextPostId += 1;
  posts = [post, ...posts];
  response.status(201).json(post);
});

app.post('/api/posts/:id/like', (request: Request, response: Response) => {
  const post = posts.find((item) => item.id === request.params.id);

  if (!post) {
    response.status(404).json({ message: 'Публикация не найдена.' });
    return;
  }

  post.likedByMe = !post.likedByMe;
  post.likesCount += post.likedByMe ? 1 : -1;
  response.status(200).json(post);
});

app.get('/api/groups', (_request: Request, response: Response) => {
  response.status(200).json(groups);
});

app.post('/api/groups/:id/join', (request: Request, response: Response) => {
  const group = groups.find((item) => item.id === request.params.id);

  if (!group) {
    response.status(404).json({ message: 'Группа не найдена.' });
    return;
  }

  group.joined = !group.joined;
  group.membersCount += group.joined ? 1 : -1;
  response.status(200).json(group);
});
