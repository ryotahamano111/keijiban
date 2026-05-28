export interface User {
  id: number
  name: string
  email: string
  role: 'USER' | 'ADMIN'
  isActive: boolean
  avatarUrl: string | null
  createdAt: string
}

export interface Thread {
  id: number
  title: string
  createdAt: string
  updatedAt: string
  authorId: number
  author: Pick<User, 'id' | 'name' | 'avatarUrl'>
  posts?: Post[]
  _count?: { posts: number }
}

export interface Post {
  id: number
  body: string
  createdAt: string
  updatedAt: string
  authorId: number
  author: Pick<User, 'id' | 'name' | 'avatarUrl'>
  threadId: number
}

export interface AuthResponse {
  token: string
  user: User
}
