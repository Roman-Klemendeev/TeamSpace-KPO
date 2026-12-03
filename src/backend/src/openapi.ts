export const openApiDocument = {
  openapi: '3.0.3',
  info: {
    title: 'TeamSpace Prototype API',
    version: '0.1.0',
    description:
      'REST API прототипа корпоративной социальной сети TeamSpace. Данные демонстрационные и хранятся в памяти процесса.',
  },
  servers: [
    {
      url: 'http://localhost:4000',
      description: 'Локальный сервер разработки',
    },
  ],
  tags: [
    { name: 'System', description: 'Состояние API' },
    { name: 'Posts', description: 'Публикации и отметки «Нравится»' },
    { name: 'Groups', description: 'Сообщества по интересам' },
  ],
  paths: {
    '/api/health': {
      get: {
        tags: ['System'],
        summary: 'Проверить доступность API',
        responses: {
          '200': {
            description: 'API работает',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    status: { type: 'string', example: 'ok' },
                    service: { type: 'string', example: 'teamspace-prototype-api' },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/posts': {
      get: {
        tags: ['Posts'],
        summary: 'Получить список публикаций',
        responses: {
          '200': {
            description: 'Список публикаций',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: { $ref: '#/components/schemas/Post' },
                },
              },
            },
          },
        },
      },
      post: {
        tags: ['Posts'],
        summary: 'Создать публикацию',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['text'],
                properties: {
                  text: {
                    type: 'string',
                    minLength: 3,
                    maxLength: 500,
                    example: 'Подготовил первый прототип TeamSpace!',
                  },
                },
              },
            },
          },
        },
        responses: {
          '201': {
            description: 'Публикация создана',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Post' },
              },
            },
          },
          '400': {
            description: 'Текст короче 3 или длиннее 500 символов',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Error' },
              },
            },
          },
        },
      },
    },
    '/api/posts/{id}/like': {
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          description: 'Идентификатор публикации, например post-1',
          schema: { type: 'string' },
        },
      ],
      post: {
        tags: ['Posts'],
        summary: 'Поставить или убрать отметку «Нравится»',
        responses: {
          '200': {
            description: 'Состояние отметки изменено',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Post' },
              },
            },
          },
          '404': {
            description: 'Публикация не найдена',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Error' },
              },
            },
          },
        },
      },
    },
    '/api/groups': {
      get: {
        tags: ['Groups'],
        summary: 'Получить список сообществ',
        responses: {
          '200': {
            description: 'Список сообществ',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: { $ref: '#/components/schemas/InterestGroup' },
                },
              },
            },
          },
        },
      },
    },
    '/api/groups/{id}/join': {
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          description: 'Идентификатор сообщества, например group-3',
          schema: { type: 'string' },
        },
      ],
      post: {
        tags: ['Groups'],
        summary: 'Вступить в сообщество или выйти из него',
        responses: {
          '200': {
            description: 'Статус участия изменён',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/InterestGroup' },
              },
            },
          },
          '404': {
            description: 'Сообщество не найдено',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Error' },
              },
            },
          },
        },
      },
    },
  },
  components: {
    schemas: {
      Post: {
        type: 'object',
        required: ['id', 'author', 'role', 'time', 'text', 'likesCount', 'likedByMe'],
        properties: {
          id: { type: 'string', example: 'post-1' },
          author: { type: 'string', example: 'Анна Смирнова' },
          role: { type: 'string', example: 'Frontend-разработчик' },
          time: { type: 'string', example: 'Сегодня, 10:30' },
          text: { type: 'string', example: 'Новости команды' },
          likesCount: { type: 'integer', minimum: 0, example: 12 },
          likedByMe: { type: 'boolean', example: false },
        },
      },
      InterestGroup: {
        type: 'object',
        required: ['id', 'name', 'description', 'membersCount', 'joined'],
        properties: {
          id: { type: 'string', example: 'group-1' },
          name: { type: 'string', example: 'Frontend-разработка' },
          description: { type: 'string', example: 'Обсуждение интерфейсов, React и TypeScript' },
          membersCount: { type: 'integer', minimum: 0, example: 24 },
          joined: { type: 'boolean', example: true },
        },
      },
      Error: {
        type: 'object',
        properties: {
          message: { type: 'string', example: 'Публикация не найдена.' },
        },
      },
    },
  },
};
