export interface UserProfile {
  id: string;
  displayName: string;
  role: 'employee' | 'moderator' | 'administrator';
  department: string;
  level: number;
  experience: number;
}

export interface Post {
  id: string;
  author: string;
  role: string;
  time: string;
  text: string;
  likesCount: number;
  likedByMe: boolean;
}

export interface InterestGroup {
  id: string;
  name: string;
  description: string;
  membersCount: number;
  joined: boolean;
}
